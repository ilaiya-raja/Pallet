const palletService = require('../services/palletService');

async function getAvailableReport(req, res) {
  try {
    const pallets = await palletService.getPalletsByStatus('Available');
    res.json(pallets);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

async function getIssuedReport(req, res) {
  try {
    const pallets = await palletService.getPalletsByStatus('Issued');
    res.json(pallets);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

async function getAgeingReport(req, res) {
  try {
    const ageing = await palletService.getAgeingReport();
    res.json(ageing);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = {
  getAvailableReport,
  getIssuedReport,
  getAgeingReport,
};
