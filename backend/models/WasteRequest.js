const mongoose = require('mongoose');

const WASTE_TYPES = [
  'Organic',
  'Plastic',
  'Paper',
  'E-waste',
  'Metal',
  'Mixed waste',
  'Other',
];

const REQUEST_STATUSES = [
  'Pending',
  'Approved',
  'Assigned',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Rejected',
  'Cancelled',
];

const wasteRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    wasteType: {
      type: String,
      enum: WASTE_TYPES,
      required: [true, 'Waste type is required'],
    },
    quantity: {
      type: String,
      required: [true, 'Approximate quantity is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
    },
    landmark: {
      type: String,
      trim: true,
      default: '',
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred pickup date is required'],
    },
    preferredTime: {
      type: String,
      required: [true, 'Preferred pickup time is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    priority: {
      type: String,
      enum: ['Normal', 'Urgent'],
      default: 'Normal',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
    },
    assignedCollector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    scheduledDate: {
      type: Date,
      default: null,
    },
    scheduledTime: {
      type: String,
      default: '',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

wasteRequestSchema.index({ user: 1, createdAt: -1 });
wasteRequestSchema.index({ assignedCollector: 1, status: 1 });
wasteRequestSchema.index({ status: 1, wasteType: 1 });

module.exports = mongoose.model('WasteRequest', wasteRequestSchema);
module.exports.WASTE_TYPES = WASTE_TYPES;
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
