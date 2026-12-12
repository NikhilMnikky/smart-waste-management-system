const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Create a notification for a single user.
 */
const createNotification = async ({ userId, title, message, requestId = '' }) => {
  try {
    if (!userId) return null;
    return await Notification.create({
      user: userId,
      title,
      message,
      requestId,
    });
  } catch (error) {
    console.error('Notification creation error:', error.message);
    return null;
  }
};

/**
 * Notify all active administrators.
 */
const notifyAdmins = async ({ title, message, requestId = '' }) => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (!admins.length) return [];
    const docs = admins.map((admin) => ({
      user: admin._id,
      title,
      message,
      requestId,
    }));
    return await Notification.insertMany(docs);
  } catch (error) {
    console.error('Admin notification error:', error.message);
    return [];
  }
};

module.exports = { createNotification, notifyAdmins };
