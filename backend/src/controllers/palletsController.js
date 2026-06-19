const palletService = require('../services/palletService');
const { writeLog, ACTIONS } = require('../services/logService');

async function createPallet(req, res) {
  try {
    const { batteryIds, dispatchDate, entryDate } = req.body;
    const pallet = await palletService.createPallet({
      batteryIds,
      dispatchDate,
      entryDate,
    });
    res.status(201).json(pallet);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

async function getAvailablePallets(req, res) {
  try {
    const pallets = await palletService.getAvailablePallets();
    res.json(pallets);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

async function issuePallet(req, res) {
  try {
    const palletId = req.params.palletId?.trim().toUpperCase();
    const { issuanceDate } = req.body;
    const pallet = await palletService.issuePallet(palletId, issuanceDate);
    res.json(pallet);
  } catch (err) {
    if (err.code === 'FIFO_VIOLATION') {
      await writeLog({
        action: ACTIONS.FIFO_VIOLATION,
        palletId: req.params.palletId?.trim().toUpperCase(),
        message: err.message,
        details: {
          scannedPalletId: err.scannedPalletId,
          expectedOldestPalletId: err.expectedOldestPalletId,
        },
      }).catch(() => {});

      return res.status(409).json({
        error: 'FIFO_VIOLATION',
        expectedOldestPalletId: err.expectedOldestPalletId,
        scannedPalletId: err.scannedPalletId,
        message: err.message,
      });
    }
    res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = {
  createPallet,
  getAvailablePallets,
  issuePallet,
};
