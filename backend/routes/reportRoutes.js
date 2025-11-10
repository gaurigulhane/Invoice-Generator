const express = require('express');
const { getDashboardMetrics } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardMetrics);

module.exports = router;

