const { getDb, admin } = require('../config/firebase');

const LOGS_COLLECTION = 'activityLogs';

const ACTIONS = {
  RECEIPT: 'RECEIPT',
  ISSUANCE: 'ISSUANCE',
  FIFO_VIOLATION: 'FIFO_VIOLATION',
};

async function writeLog({ action, palletId, message, details = {} }) {
  const db = getDb();
  const entry = {
    action,
    palletId,
    message,
    details,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  };

  const docRef = await db.collection(LOGS_COLLECTION).add(entry);
  return { id: docRef.id, ...entry };
}

async function getLogs({ action, palletId, limit = 100 } = {}) {
  const fetchLimit = action || palletId ? Math.min(Number(limit) * 5, 500) : Number(limit);

  const snapshot = await getDb()
    .collection(LOGS_COLLECTION)
    .orderBy('timestamp', 'desc')
    .limit(fetchLimit)
    .get();

  let logs = snapshot.docs.map((doc) => formatLog(doc.id, doc.data()));

  if (action) {
    logs = logs.filter((log) => log.action === action);
  }
  if (palletId) {
    const id = palletId.trim().toUpperCase();
    logs = logs.filter((log) => log.palletId === id);
  }

  return logs.slice(0, Number(limit));
}

function formatLog(id, data) {
  const formatted = { id, ...data };
  if (formatted.timestamp && formatted.timestamp.toDate) {
    formatted.timestamp = formatted.timestamp.toDate().toISOString();
  }
  return formatted;
}

module.exports = { writeLog, getLogs, ACTIONS };
