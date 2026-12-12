const WasteRequest = require('../models/WasteRequest');

/**
 * Generate a unique human-readable Waste Request ID (e.g. SWM-2026-4821).
 */
const generateRequestId = async () => {
  const year = new Date().getFullYear();
  let unique = false;
  let requestId = '';

  while (!unique) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    requestId = `SWM-${year}-${randomNum}`;
    const existing = await WasteRequest.findOne({ requestId }).select('_id');
    if (!existing) {
      unique = true;
    }
  }

  return requestId;
};

module.exports = generateRequestId;
