const inventoryService = require('../services/inventoryService');

async function getInventory(req, res) {
  try {
    const inventory = await inventoryService.getInventory();
    res.json(inventory);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = { getInventory };
