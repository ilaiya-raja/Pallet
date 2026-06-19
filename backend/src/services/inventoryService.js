const { getDb } = require('../config/firebase');

const PALLETS_COLLECTION = 'pallets';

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

async function getInventory() {
  const snapshot = await getDb().collection(PALLETS_COLLECTION).get();
  const pallets = snapshot.docs
    .map((doc) => formatPallet(doc.data()))
    .sort((a, b) => {
      const aTime = a.createdAt || '';
      const bTime = b.createdAt || '';
      return bTime.localeCompare(aTime);
    });

  const available = pallets.filter((p) => p.status === 'Available');
  const issued = pallets.filter((p) => p.status === 'Issued');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const palletsWithAge = pallets.map((pallet) => {
    const dispatch = new Date(pallet.dispatchDate + 'T00:00:00');
    const daysInQueue =
      pallet.status === 'Available'
        ? Math.floor((today - dispatch) / (1000 * 60 * 60 * 24))
        : null;
    return { ...pallet, daysInQueue, batteryCount: pallet.batteryIds?.length || 12 };
  });

  return {
    summary: {
      totalPallets: pallets.length,
      availablePallets: available.length,
      issuedPallets: issued.length,
      totalBatteries: pallets.length * 12,
      availableBatteries: available.length * 12,
      issuedBatteries: issued.length * 12,
      oldestAvailable: available.length
        ? available.sort((a, b) => a.dispatchDate.localeCompare(b.dispatchDate))[0].palletId
        : null,
    },
    pallets: palletsWithAge,
  };
}

module.exports = { getInventory };
