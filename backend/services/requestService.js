const mongoose = require('mongoose');
const WasteRequest = require('../models/WasteRequest');
const StatusHistory = require('../models/StatusHistory');

/**
 * Find a WasteRequest either by Mongo ObjectId or by its custom requestId (e.g. SWM-2026-1001).
 */
const findRequestByIdOrCode = async (idOrCode) => {
  const query = mongoose.Types.ObjectId.isValid(idOrCode)
    ? { _id: idOrCode }
    : { requestId: idOrCode };

  return WasteRequest.findOne(query)
    .populate('user', 'name email phone address')
    .populate('assignedCollector', 'name email phone vehicleNumber assignedZone');
};

/**
 * Append a new entry to StatusHistory for a WasteRequest.
 */
const addStatusHistory = async ({ wasteRequestId, status, changedBy, remarks = '' }) => {
  return StatusHistory.create({
    wasteRequest: wasteRequestId,
    status,
    changedBy,
    remarks,
    timestamp: new Date(),
  });
};

module.exports = { findRequestByIdOrCode, addStatusHistory };
