const express = require('express');
const palletsController = require('../controllers/palletsController');

const router = express.Router();

router.post('/', palletsController.createPallet);
router.get('/', palletsController.getAvailablePallets);
router.post('/:palletId/issue', palletsController.issuePallet);

module.exports = router;
