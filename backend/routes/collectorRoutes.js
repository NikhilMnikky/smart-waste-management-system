const express = require('express');
const { getCollectorRequests } = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/requests', authorize('collector', 'admin'), getCollectorRequests);

module.exports = router;
