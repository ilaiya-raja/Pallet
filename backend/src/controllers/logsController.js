const logService = require('../services/logService');

async function getLogs(req, res) {
  try {
    const { action, palletId, limit } = req.query;
    const logs = await logService.getLogs({ action, palletId, limit });
    res.json(logs);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = { getLogs };
