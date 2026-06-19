const { getDb, admin } = require('../config/firebase');
const { writeLog, ACTIONS } = require('./logService');

const PALLETS_COLLECTION = 'pallets';
const COUNTERS_COLLECTION = 'counters';
const PALLET_COUNTER_DOC = 'pallets';

function isValidDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const match = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  if (!match) return false;
  const date = new Date(dateStr + 'T00:00:00');
  return !isNaN(date.getTime());
}

function validateBatteryIds(batteryIds) {
  if (!Array.isArray(batteryIds) || batteryIds.length !== 12) {
    return { valid: false, error: 'Exactly 12 battery IDs are required.' };
  }
  for (const id of batteryIds) {
    if (typeof id !== 'string' || id.trim() === '') {
      return { valid: false, error: 'Each battery ID must be a non-empty string.' };
    }
  }
  return { valid: true };
}

async function generatePalletId(transaction) {
  const counterRef = getDb().collection(COUNTERS_COLLECTION).doc(PALLET_COUNTER_DOC);
  const counterDoc = await transaction.get(counterRef);

  let lastId = 0;
  if (counterDoc.exists) {
    lastId = counterDoc.data().lastId || 0;
  }

  const nextId = lastId + 1;
  transaction.set(counterRef, { lastId: nextId }, { merge: true });

  return `P${String(nextId).padStart(3, '0')}`;
}

async function createPallet({ batteryIds, dispatchDate, entryDate }) {
  const batteryValidation = validateBatteryIds(batteryIds);
  if (!batteryValidation.valid) {
    const err = new Error(batteryValidation.error);
    err.status = 400;
    throw err;
  }

  if (!isValidDate(dispatchDate)) {
    const err = new Error('dispatchDate must be a valid date in YYYY-MM-DD format.');
    err.status = 400;
    throw err;
  }

  if (!isValidDate(entryDate)) {
    const err = new Error('entryDate must be a valid date in YYYY-MM-DD format.');
    err.status = 400;
    throw err;
  }

  const db = getDb();
  const now = admin.firestore.FieldValue.serverTimestamp();

  const pallet = await db.runTransaction(async (transaction) => {
    const palletId = await generatePalletId(transaction);
    const docRef = db.collection(PALLETS_COLLECTION).doc(palletId);

    const palletData = {
      palletId,
      batteryIds,
      dispatchDate,
      entryDate,
      status: 'Available',
      issuanceDate: null,
      createdAt: now,
      updatedAt: now,
    };

    transaction.set(docRef, palletData);
    return palletData;
  });

  await writeLog({
    action: ACTIONS.RECEIPT,
    palletId: pallet.palletId,
    message: `Pallet ${pallet.palletId} received into inventory.`,
    details: { dispatchDate, entryDate, batteryCount: 12 },
  });

  return formatPallet(pallet);
}

async function getAvailablePallets() {
  const snapshot = await getDb()
    .collection(PALLETS_COLLECTION)
    .where('status', '==', 'Available')
    .get();

  const pallets = snapshot.docs.map((doc) => formatPallet(doc.data()));
  pallets.sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate));

  return pallets.map((pallet, index) => ({
    ...pallet,
    isOldest: index === 0,
  }));
}

async function getPalletsByStatus(status) {
  const snapshot = await getDb()
    .collection(PALLETS_COLLECTION)
    .where('status', '==', status)
    .get();

  const pallets = snapshot.docs.map((doc) => formatPallet(doc.data()));

  if (status === 'Available') {
    pallets.sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate));
  } else if (status === 'Issued') {
    pallets.sort((a, b) => {
      if (!a.issuanceDate) return 1;
      if (!b.issuanceDate) return -1;
      return a.issuanceDate.localeCompare(b.issuanceDate);
    });
  }

  return pallets;
}

async function getAgeingReport() {
  const pallets = await getPalletsByStatus('Available');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const ageing = pallets.map((pallet) => {
    const dispatch = new Date(pallet.dispatchDate + 'T00:00:00');
    const daysElapsed = Math.floor((today - dispatch) / (1000 * 60 * 60 * 24));
    return {
      ...pallet,
      daysElapsed,
    };
  });

  ageing.sort((a, b) => b.daysElapsed - a.daysElapsed);
  return ageing;
}

async function issuePallet(palletId, issuanceDate) {
  if (!isValidDate(issuanceDate)) {
    const err = new Error('issuanceDate must be a valid date in YYYY-MM-DD format.');
    err.status = 400;
    throw err;
  }

  const db = getDb();

  const issued = await db.runTransaction(async (transaction) => {
    const palletRef = db.collection(PALLETS_COLLECTION).doc(palletId);
    const palletDoc = await transaction.get(palletRef);

    if (!palletDoc.exists) {
      const err = new Error(`Pallet ${palletId} not found.`);
      err.status = 404;
      throw err;
    }

    const palletData = palletDoc.data();

    if (palletData.status === 'Issued') {
      const err = new Error(`Pallet ${palletId} has already been issued.`);
      err.status = 400;
      throw err;
    }

    const availableQuery = db
      .collection(PALLETS_COLLECTION)
      .where('status', '==', 'Available');

    const availableSnapshot = await transaction.get(availableQuery);

    const availablePallets = availableSnapshot.docs
      .map((doc) => doc.data())
      .sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate));

    if (availablePallets.length === 0) {
      const err = new Error('No available pallets to issue.');
      err.status = 400;
      throw err;
    }

    const oldestPallet = availablePallets[0];

    if (oldestPallet.palletId !== palletId) {
      const err = new Error(
        `FIFO Violation. Oldest available pallet is ${oldestPallet.palletId}. Please issue ${oldestPallet.palletId} first.`
      );
      err.status = 409;
      err.code = 'FIFO_VIOLATION';
      err.expectedOldestPalletId = oldestPallet.palletId;
      err.scannedPalletId = palletId;
      throw err;
    }

    const now = admin.firestore.FieldValue.serverTimestamp();
    transaction.update(palletRef, {
      status: 'Issued',
      issuanceDate,
      updatedAt: now,
    });

    return {
      pallet: formatPallet({
        ...palletData,
        status: 'Issued',
        issuanceDate,
      }),
      dispatchDate: palletData.dispatchDate,
    };
  });

  await writeLog({
    action: ACTIONS.ISSUANCE,
    palletId,
    message: `Pallet ${palletId} issued from inventory.`,
    details: { issuanceDate, dispatchDate: issued.dispatchDate },
  });

  return issued.pallet;
}

function formatPallet(data) {
  const formatted = { ...data };
  if (formatted.createdAt && formatted.createdAt.toDate) {
    formatted.createdAt = formatted.createdAt.toDate().toISOString();
  }
  if (formatted.updatedAt && formatted.updatedAt.toDate) {
    formatted.updatedAt = formatted.updatedAt.toDate().toISOString();
  }
  return formatted;
}

module.exports = {
  createPallet,
  getAvailablePallets,
  getPalletsByStatus,
  getAgeingReport,
  issuePallet,
  validateBatteryIds,
  isValidDate,
};
