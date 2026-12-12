const express = require('express');
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  cancelRequest,
  approveRequest,
  rejectRequest,
  assignCollector,
  schedulePickup,
  updateCollectionStatus,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// Citizen specific route (placed before /:id)
router.get('/my', authorize('citizen', 'admin'), getMyRequests);

router
  .route('/')
  .post(authorize('citizen', 'admin'), upload.single('image'), createRequest)
  .get(authorize('admin'), getAllRequests);

router
  .route('/:id')
  .get(getRequestById)
  .put(upload.single('image'), updateRequest)
  .delete(deleteRequest);

// Citizen action
router.put('/:id/cancel', authorize('citizen', 'admin'), cancelRequest);

// Admin actions
router.put('/:id/approve', authorize('admin'), approveRequest);
router.put('/:id/reject', authorize('admin'), rejectRequest);
router.put('/:id/assign', authorize('admin'), assignCollector);
router.put('/:id/schedule', authorize('admin'), schedulePickup);

// Collector & Admin status update
router.put('/:id/status', authorize('collector', 'admin'), updateCollectionStatus);

module.exports = router;
