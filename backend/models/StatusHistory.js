const mongoose = require('mongoose');
const { REQUEST_STATUSES } = require('./WasteRequest');

const statusHistorySchema = new mongoose.Schema({
  wasteRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WasteRequest',
    required: true,
  },
  status: {
    type: String,
    enum: REQUEST_STATUSES,
    required: true,
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  remarks: {
    type: String,
    trim: true,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

statusHistorySchema.index({ wasteRequest: 1, timestamp: 1 });

module.exports = mongoose.model('StatusHistory', statusHistorySchema);
