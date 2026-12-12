const WasteRequest = require('../models/WasteRequest');
const StatusHistory = require('../models/StatusHistory');
const User = require('../models/User');
const generateRequestId = require('../utils/generateRequestId');
const { createNotification, notifyAdmins } = require('../services/notificationService');
const { findRequestByIdOrCode, addStatusHistory } = require('../services/requestService');

/**
 * @desc    Create a new waste collection request
 * @route   POST /api/requests
 * @access  Private (Citizen, Admin)
 */
const createRequest = async (req, res, next) => {
  try {
    const {
      wasteType,
      quantity,
      address,
      landmark,
      preferredDate,
      preferredTime,
      description,
      priority,
    } = req.body;

    if (!wasteType || !quantity || !address || !preferredDate || !preferredTime) {
      return res.status(400).json({
        success: false,
        message:
          'Waste type, approximate quantity, pickup address, preferred date, and preferred time are required.',
      });
    }

    const requestId = await generateRequestId();
    const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';

    const wasteRequest = await WasteRequest.create({
      requestId,
      user: req.user._id,
      wasteType,
      quantity: quantity.trim(),
      address: address.trim(),
      landmark: landmark ? landmark.trim() : '',
      preferredDate,
      preferredTime: preferredTime.trim(),
      description: description ? description.trim() : '',
      image: imagePath,
      priority: priority === 'Urgent' ? 'Urgent' : 'Normal',
      status: 'Pending',
    });

    await addStatusHistory({
      wasteRequestId: wasteRequest._id,
      status: 'Pending',
      changedBy: req.user._id,
      remarks: 'Waste collection request submitted by citizen.',
    });

    await createNotification({
      userId: req.user._id,
      title: 'Request Submitted',
      message: `Your waste collection request ${requestId} has been submitted and is pending review.`,
      requestId,
    });

    await notifyAdmins({
      title: `New ${wasteRequest.priority} Request`,
      message: `${req.user.name} submitted request ${requestId} (${wasteType}, ${quantity}).`,
      requestId,
    });

    const populated = await findRequestByIdOrCode(wasteRequest._id);

    res.status(201).json({
      success: true,
      message: 'Waste collection request submitted successfully.',
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in citizen's requests with search, filter, sort & summary
 * @route   GET /api/requests/my
 * @access  Private (Citizen)
 */
const getMyRequests = async (req, res, next) => {
  try {
    const { search, status, wasteType, priority, sort = 'newest' } = req.query;
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (wasteType) filter.wasteType = wasteType;
    if (priority) filter.priority = priority;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { requestId: regex },
        { address: regex },
        { landmark: regex },
        { wasteType: regex },
        { description: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };
    if (sort === 'preferredDate') sortObj = { preferredDate: 1 };

    const [requests, allUserRequests] = await Promise.all([
      WasteRequest.find(filter)
        .populate('assignedCollector', 'name phone email vehicleNumber assignedZone')
        .sort(sortObj),
      WasteRequest.find({ user: req.user._id }).select('status'),
    ]);

    const summary = {
      total: allUserRequests.length,
      pending: allUserRequests.filter((r) =>
        ['Pending', 'Approved'].includes(r.status)
      ).length,
      assigned: allUserRequests.filter((r) =>
        ['Assigned', 'Pickup Scheduled', 'Collected'].includes(r.status)
      ).length,
      completed: allUserRequests.filter((r) => r.status === 'Completed').length,
    };

    res.json({
      success: true,
      count: requests.length,
      summary,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all waste collection requests (Admin)
 * @route   GET /api/requests
 * @access  Private/Admin
 */
const getAllRequests = async (req, res, next) => {
  try {
    const { search, status, wasteType, priority, collectorId, sort = 'newest' } =
      req.query;

    const filter = {};
    if (status) filter.status = status;
    if (wasteType) filter.wasteType = wasteType;
    if (priority) filter.priority = priority;
    if (collectorId) filter.assignedCollector = collectorId;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }, { phone: regex }],
      }).select('_id');
      const userIds = matchingUsers.map((u) => u._id);

      filter.$or = [
        { requestId: regex },
        { address: regex },
        { landmark: regex },
        { wasteType: regex },
        { user: { $in: userIds } },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };
    if (sort === 'preferredDate') sortObj = { preferredDate: 1 };

    const requests = await WasteRequest.find(filter)
      .populate('user', 'name email phone address')
      .populate('assignedCollector', 'name email phone vehicleNumber assignedZone')
      .sort(sortObj);

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single waste request + status history by _id or requestId
 * @route   GET /api/requests/:id
 * @access  Private (Owner, Assigned Collector, or Admin)
 */
const getRequestById = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Waste collection request not found.',
      });
    }

    const isOwner = request.user?._id?.toString() === req.user._id.toString();
    const isAssignedCollector =
      request.assignedCollector?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAssignedCollector && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this request.',
      });
    }

    const statusHistory = await StatusHistory.find({ wasteRequest: request._id })
      .populate('changedBy', 'name role email')
      .sort({ timestamp: 1 });

    res.json({
      success: true,
      request,
      statusHistory,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update request details (Owner while Pending, or Admin)
 * @route   PUT /api/requests/:id
 * @access  Private
 */
const updateRequest = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const isOwner = request.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && (!isOwner || request.status !== 'Pending')) {
      return res.status(403).json({
        success: false,
        message: 'Only pending requests can be edited by the owner.',
      });
    }

    const editableFields = [
      'wasteType',
      'quantity',
      'address',
      'landmark',
      'preferredDate',
      'preferredTime',
      'description',
      'priority',
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    });

    if (req.file) {
      request.image = `/uploads/${req.file.filename}`;
    }

    await request.save();
    const updated = await findRequestByIdOrCode(request._id);

    res.json({
      success: true,
      message: 'Request updated successfully.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete request
 * @route   DELETE /api/requests/:id
 * @access  Private (Admin, or Owner if Pending/Cancelled)
 */
const deleteRequest = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const isOwner = request.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && !(isOwner && ['Pending', 'Cancelled'].includes(request.status))) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this request.',
      });
    }

    await StatusHistory.deleteMany({ wasteRequest: request._id });
    await WasteRequest.deleteOne({ _id: request._id });

    res.json({
      success: true,
      message: 'Waste collection request deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Citizen cancels a request before it is collected
 * @route   PUT /api/requests/:id/cancel
 * @access  Private (Citizen/Owner or Admin)
 */
const cancelRequest = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const isOwner = request.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this request.',
      });
    }

    const nonCancellable = ['Collected', 'Completed', 'Rejected', 'Cancelled'];
    if (nonCancellable.includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a request that is already '${request.status}'.`,
      });
    }

    request.status = 'Cancelled';
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status: 'Cancelled',
      changedBy: req.user._id,
      remarks: req.body.remarks || 'Cancelled by citizen.',
    });

    await notifyAdmins({
      title: 'Request Cancelled',
      message: `Request ${request.requestId} was cancelled by ${req.user.name}.`,
      requestId: request.requestId,
    });

    if (request.assignedCollector) {
      await createNotification({
        userId: request.assignedCollector._id,
        title: 'Assigned Pickup Cancelled',
        message: `Request ${request.requestId} has been cancelled.`,
        requestId: request.requestId,
      });
    }

    const updated = await findRequestByIdOrCode(request._id);
    res.json({
      success: true,
      message: 'Request cancelled successfully.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin approves a request
 * @route   PUT /api/requests/:id/approve
 * @access  Private/Admin
 */
const approveRequest = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (['Cancelled', 'Rejected', 'Completed'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot approve a request with status '${request.status}'.`,
      });
    }

    request.status = 'Approved';
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status: 'Approved',
      changedBy: req.user._id,
      remarks: req.body.remarks || 'Request verified and approved by admin.',
    });

    await createNotification({
      userId: request.user._id,
      title: 'Request Approved',
      message: `Your waste collection request ${request.requestId} has been approved.`,
      requestId: request.requestId,
    });

    const updated = await findRequestByIdOrCode(request._id);
    res.json({
      success: true,
      message: 'Request approved successfully.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin rejects a request
 * @route   PUT /api/requests/:id/reject
 * @access  Private/Admin
 */
const rejectRequest = async (req, res, next) => {
  try {
    const request = await findRequestByIdOrCode(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (['Collected', 'Completed', 'Cancelled'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a request that is '${request.status}'.`,
      });
    }

    const reason = req.body.remarks || req.body.reason || 'Request rejected by admin.';
    request.status = 'Rejected';
    request.rejectionReason = reason;
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status: 'Rejected',
      changedBy: req.user._id,
      remarks: reason,
    });

    await createNotification({
      userId: request.user._id,
      title: 'Request Rejected',
      message: `Your request ${request.requestId} was rejected. Reason: ${reason}`,
      requestId: request.requestId,
    });

    const updated = await findRequestByIdOrCode(request._id);
    res.json({
      success: true,
      message: 'Request rejected.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin assigns a collector to a request
 * @route   PUT /api/requests/:id/assign
 * @access  Private/Admin
 */
const assignCollector = async (req, res, next) => {
  try {
    const { collectorId, remarks } = req.body;
    if (!collectorId) {
      return res.status(400).json({
        success: false,
        message: 'Please select a collector to assign.',
      });
    }

    const [request, collector] = await Promise.all([
      findRequestByIdOrCode(req.params.id),
      User.findOne({ _id: collectorId, role: 'collector' }),
    ]);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (!collector) {
      return res.status(404).json({ success: false, message: 'Collector not found.' });
    }

    if (!collector.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Cannot assign an inactive collector.',
      });
    }

    if (['Cancelled', 'Rejected', 'Completed'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot assign collector when status is '${request.status}'.`,
      });
    }

    request.assignedCollector = collector._id;
    request.status = 'Assigned';
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status: 'Assigned',
      changedBy: req.user._id,
      remarks: remarks || `Assigned to collector ${collector.name}.`,
    });

    await Promise.all([
      createNotification({
        userId: request.user._id,
        title: 'Collector Assigned',
        message: `Collector ${collector.name} (${collector.phone}) has been assigned to request ${request.requestId}.`,
        requestId: request.requestId,
      }),
      createNotification({
        userId: collector._id,
        title: 'New Pickup Assigned',
        message: `You have been assigned request ${request.requestId} (${request.wasteType}, ${request.quantity}) at ${request.address}.`,
        requestId: request.requestId,
      }),
    ]);

    const updated = await findRequestByIdOrCode(request._id);
    res.json({
      success: true,
      message: `Collector ${collector.name} assigned successfully.`,
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin schedules pickup date and time
 * @route   PUT /api/requests/:id/schedule
 * @access  Private/Admin
 */
const schedulePickup = async (req, res, next) => {
  try {
    const { scheduledDate, scheduledTime, remarks } = req.body;
    const request = await findRequestByIdOrCode(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (!request.assignedCollector) {
      return res.status(400).json({
        success: false,
        message: 'Please assign a collector before scheduling pickup.',
      });
    }

    const pickupDate = scheduledDate || request.preferredDate;
    const pickupTime = scheduledTime || request.preferredTime;

    request.scheduledDate = pickupDate;
    request.scheduledTime = pickupTime;
    request.status = 'Pickup Scheduled';
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status: 'Pickup Scheduled',
      changedBy: req.user._id,
      remarks:
        remarks ||
        `Pickup scheduled for ${new Date(pickupDate).toLocaleDateString()} at ${pickupTime}.`,
    });

    await Promise.all([
      createNotification({
        userId: request.user._id,
        title: 'Pickup Scheduled',
        message: `Pickup for request ${request.requestId} is scheduled on ${new Date(
          pickupDate
        ).toLocaleDateString()} (${pickupTime}).`,
        requestId: request.requestId,
      }),
      createNotification({
        userId: request.assignedCollector._id,
        title: 'Pickup Scheduled',
        message: `Request ${request.requestId} is scheduled for ${new Date(
          pickupDate
        ).toLocaleDateString()} (${pickupTime}).`,
        requestId: request.requestId,
      }),
    ]);

    const updated = await findRequestByIdOrCode(request._id);
    res.json({
      success: true,
      message: 'Pickup scheduled successfully.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get requests assigned to logged-in collector + dashboard summary
 * @route   GET /api/collector/requests
 * @access  Private/Collector
 */
const getCollectorRequests = async (req, res, next) => {
  try {
    const { search, status, priority, sort = 'newest' } = req.query;
    const filter = { assignedCollector: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { requestId: regex },
        { address: regex },
        { wasteType: regex },
        { landmark: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };
    if (sort === 'preferredDate') sortObj = { preferredDate: 1 };

    const [requests, allAssigned] = await Promise.all([
      WasteRequest.find(filter)
        .populate('user', 'name phone email address')
        .sort(sortObj),
      WasteRequest.find({ assignedCollector: req.user._id }).select(
        'status preferredDate scheduledDate'
      ),
    ]);

    const todayStr = new Date().toISOString().slice(0, 10);
    const todaysPickups = allAssigned.filter((r) => {
      const d = r.scheduledDate || r.preferredDate;
      return (
        d &&
        new Date(d).toISOString().slice(0, 10) === todayStr &&
        !['Completed', 'Cancelled', 'Rejected'].includes(r.status)
      );
    }).length;

    const summary = {
      assignedTotal: allAssigned.length,
      todaysPickups,
      completedPickups: allAssigned.filter((r) => r.status === 'Completed').length,
      pendingPickups: allAssigned.filter((r) =>
        ['Assigned', 'Pickup Scheduled', 'Collected'].includes(r.status)
      ).length,
    };

    res.json({
      success: true,
      count: requests.length,
      summary,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update collection status (Collector or Admin)
 * @route   PUT /api/requests/:id/status
 * @access  Private (Collector, Admin)
 */
const updateCollectionStatus = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;
    const request = await findRequestByIdOrCode(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Target status is required.',
      });
    }

    if (req.user.role === 'collector') {
      const isAssigned =
        request.assignedCollector &&
        request.assignedCollector._id.toString() === req.user._id.toString();

      if (!isAssigned) {
        return res.status(403).json({
          success: false,
          message: 'You can only update requests assigned to you.',
        });
      }

      const collectorAllowed = [
        'Assigned',
        'Pickup Scheduled',
        'Collected',
        'Completed',
      ];
      if (!collectorAllowed.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Collectors can only set status to: ${collectorAllowed.join(', ')}.`,
        });
      }
    }

    request.status = status;
    await request.save();

    await addStatusHistory({
      wasteRequestId: request._id,
      status,
      changedBy: req.user._id,
      remarks:
        remarks ||
        `Status updated to '${status}' by ${req.user.name} (${req.user.role}).`,
    });

    await createNotification({
      userId: request.user._id,
      title: `Status Updated: ${status}`,
      message: `Your waste request ${request.requestId} is now '${status}'.`,
      requestId: request.requestId,
    });

    if (req.user.role === 'collector') {
      await notifyAdmins({
        title: `Collection ${status}`,
        message: `Collector ${req.user.name} marked request ${request.requestId} as '${status}'.`,
        requestId: request.requestId,
      });
    }

    const updated = await findRequestByIdOrCode(request._id);
    const statusHistory = await StatusHistory.find({ wasteRequest: request._id })
      .populate('changedBy', 'name role email')
      .sort({ timestamp: 1 });

    res.json({
      success: true,
      message: `Request status updated to '${status}'.`,
      request: updated,
      statusHistory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
  getCollectorRequests,
  updateCollectionStatus,
};
