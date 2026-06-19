const express = require('express');
const reportsController = require('../controllers/reportsController');

const router = express.Router();

router.get('/available', reportsController.getAvailableReport);
router.get('/issued', reportsController.getIssuedReport);
router.get('/ageing', reportsController.getAgeingReport);

module.exports = router;
