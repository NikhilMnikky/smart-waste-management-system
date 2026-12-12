const express = require('express');
const {
  getDashboardReport,
  getWasteTypesReport,
  getMonthlyReport,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardReport);
router.get('/waste-types', getWasteTypesReport);
router.get('/monthly', getMonthlyReport);

module.exports = router;
