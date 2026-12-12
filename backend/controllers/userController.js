const User = require('../models/User');
const WasteRequest = require('../models/WasteRequest');

/**
 * @desc    Get all users (optionally filtered by role, search, or status)
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, search, isActive } = req.query;
    const filter = {};

    if (role) {
      filter.role = role;
    }

    if (isActive !== undefined && isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }, { address: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

    // Attach assigned request statistics for collectors
    const collectorIds = users
      .filter((u) => u.role === 'collector')
      .map((u) => u._id);

    let statsMap = {};
    if (collectorIds.length > 0) {
      const counts = await WasteRequest.aggregate([
        { $match: { assignedCollector: { $in: collectorIds } } },
        {
          $group: {
            _id: '$assignedCollector',
            totalAssigned: { $sum: 1 },
            activeAssigned: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['Assigned', 'Pickup Scheduled', 'Collected']] },
                  1,
                  0,
                ],
              },
            },
            completedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
          },
        },
      ]);

      statsMap = counts.reduce((acc, item) => {
        acc[item._id.toString()] = item;
        return acc;
      }, {});
    }

    const enrichedUsers = users.map((u) => {
      const obj = u.toObject();
      if (u.role === 'collector') {
        const stats = statsMap[u._id.toString()] || {
          totalAssigned: 0,
          activeAssigned: 0,
          completedCount: 0,
        };
        obj.stats = stats;
      }
      return obj;
    });

    res.json({
      success: true,
      count: enrichedUsers.length,
      users: enrichedUsers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new user or collector (Admin only)
 * @route   POST /api/users
 * @access  Private/Admin
 */
const createUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      role = 'collector',
      vehicleNumber = '',
      assignedZone = '',
    } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and phone number are required.',
      });
    }

    if (!['citizen', 'collector', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone.trim(),
      address: address ? address.trim() : '',
      role,
      vehicleNumber: vehicleNumber.trim(),
      assignedZone: assignedZone.trim(),
    });

    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} added successfully.`,
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single user by ID (with assigned requests if collector, or own requests if citizen)
 * @route   GET /api/users/:id
 * @access  Private (Admin or self)
 */
const getUserById = async (req, res, next) => {
  try {
    if (
      req.user.role !== 'admin' &&
      req.user._id.toString() !== req.params.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this user profile.',
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let requests = [];
    if (user.role === 'collector') {
      requests = await WasteRequest.find({ assignedCollector: user._id })
        .populate('user', 'name phone address')
        .sort({ createdAt: -1 });
    } else if (user.role === 'citizen') {
      requests = await WasteRequest.find({ user: user._id }).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      user,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user details or toggle active status
 * @route   PUT /api/users/:id
 * @access  Private (Admin or self)
 */
const updateUser = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user._id.toString() === req.params.id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const {
      name,
      email,
      phone,
      address,
      isActive,
      vehicleNumber,
      assignedZone,
      password,
    } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();
    if (vehicleNumber !== undefined) user.vehicleNumber = vehicleNumber.trim();
    if (assignedZone !== undefined) user.assignedZone = assignedZone.trim();

    if (isAdmin) {
      if (email !== undefined && email.toLowerCase().trim() !== user.email) {
        const dup = await User.findOne({ email: email.toLowerCase().trim() });
        if (dup) {
          return res.status(400).json({
            success: false,
            message: 'Email is already in use by another account.',
          });
        }
        user.email = email.toLowerCase().trim();
      }
      if (typeof isActive === 'boolean') {
        // Prevent admin from deactivating their own currently logged-in account
        if (isSelf && !isActive) {
          return res.status(400).json({
            success: false,
            message: 'You cannot deactivate your own admin account.',
          });
        }
        user.isActive = isActive;
      }
      if (password && password.length >= 6) {
        user.password = password;
      }
    }

    const updated = await user.save();
    const userObj = updated.toObject();
    delete userObj.password;

    res.json({
      success: true,
      message: 'User updated successfully.',
      user: userObj,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await User.deleteOne({ _id: user._id });

    res.json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
};
