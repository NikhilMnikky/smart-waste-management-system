const User = require('../models/User');
const WasteRequest = require('../models/WasteRequest');
const { WASTE_TYPES, REQUEST_STATUSES } = require('../models/WasteRequest');

/**
 * Helper to construct a MongoDB createdAt date range filter from query params.
 */
const buildDateFilter = (range, startDate, endDate) => {
  const now = new Date();
  let start = null;
  let end = null;

  if (range === 'today') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  } else if (range === 'week') {
    start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    end = new Date(now);
    end.setHours(23, 59, 59, 999);
  } else if (range === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  } else if (range === 'custom' && (startDate || endDate)) {
    if (startDate) {
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
    }
    if (endDate) {
      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    }
  }

  if (!start && !end) return {};
  const createdAt = {};
  if (start) createdAt.$gte = start;
  if (end) createdAt.$lte = end;
  return { createdAt };
};

/**
 * Extract numeric kg estimate from a quantity string (e.g. "12 kg" -> 12).
 */
const parseQuantityNumber = (quantityStr) => {
  if (!quantityStr) return 0;
  const match = String(quantityStr).match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
};

/**
 * @desc    Admin dashboard & reports summary
 * @route   GET /api/reports/dashboard
 * @access  Private/Admin
 */
const getDashboardReport = async (req, res, next) => {
  try {
    const { range = 'all', startDate, endDate } = req.query;
    const dateFilter = buildDateFilter(range, startDate, endDate);

    const [totalUsers, totalCollectors, activeCollectors, requests, collectors] =
      await Promise.all([
        User.countDocuments({ role: 'citizen' }),
        User.countDocuments({ role: 'collector' }),
        User.countDocuments({ role: 'collector', isActive: true }),
        WasteRequest.find(dateFilter)
          .populate('user', 'name email')
          .populate('assignedCollector', 'name email vehicleNumber')
          .sort({ createdAt: -1 }),
        User.find({ role: 'collector' }).select('name email phone vehicleNumber isActive assignedZone'),
      ]);

    const statusCounts = REQUEST_STATUSES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});

    let totalCollectedWasteKg = 0;
    requests.forEach((reqItem) => {
      if (statusCounts[reqItem.status] !== undefined) {
        statusCounts[reqItem.status] += 1;
      }
      if (['Collected', 'Completed'].includes(reqItem.status)) {
        totalCollectedWasteKg += parseQuantityNumber(reqItem.quantity);
      }
    });

    const collectorPerformance = collectors.map((col) => {
      const colRequests = requests.filter(
        (r) =>
          r.assignedCollector &&
          r.assignedCollector._id.toString() === col._id.toString()
      );
      const completed = colRequests.filter((r) => r.status === 'Completed').length;
      const inProgress = colRequests.filter((r) =>
        ['Assigned', 'Pickup Scheduled', 'Collected'].includes(r.status)
      ).length;
      const totalAssigned = colRequests.length;
      const completionRate =
        totalAssigned > 0 ? Math.round((completed / totalAssigned) * 100) : 0;

      return {
        _id: col._id,
        name: col.name,
        email: col.email,
        phone: col.phone,
        vehicleNumber: col.vehicleNumber,
        assignedZone: col.assignedZone,
        isActive: col.isActive,
        totalAssigned,
        completed,
        inProgress,
        completionRate,
      };
    });

    res.json({
      success: true,
      counts: {
        totalUsers,
        totalCollectors,
        activeCollectors,
        totalRequests: requests.length,
        pendingRequests: statusCounts['Pending'],
        approvedRequests: statusCounts['Approved'],
        assignedRequests:
          statusCounts['Assigned'] + statusCounts['Pickup Scheduled'],
        collectedRequests: statusCounts['Collected'],
        completedRequests: statusCounts['Completed'],
        cancelledRequests: statusCounts['Cancelled'],
        rejectedRequests: statusCounts['Rejected'],
      },
      totalCollectedWasteKg: Math.round(totalCollectedWasteKg * 10) / 10,
      statusDistribution: REQUEST_STATUSES.map((status) => ({
        status,
        count: statusCounts[status],
      })),
      collectorPerformance,
      recentRequests: requests.slice(0, 6),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Waste type distribution statistics
 * @route   GET /api/reports/waste-types
 * @access  Private/Admin
 */
const getWasteTypesReport = async (req, res, next) => {
  try {
    const { range = 'all', startDate, endDate } = req.query;
    const dateFilter = buildDateFilter(range, startDate, endDate);

    const requests = await WasteRequest.find(dateFilter).select('wasteType status quantity');
    const total = requests.length;

    const map = WASTE_TYPES.reduce((acc, type) => {
      acc[type] = { wasteType: type, count: 0, completed: 0, totalKg: 0 };
      return acc;
    }, {});

    requests.forEach((r) => {
      if (!map[r.wasteType]) {
        map[r.wasteType] = { wasteType: r.wasteType, count: 0, completed: 0, totalKg: 0 };
      }
      map[r.wasteType].count += 1;
      if (['Collected', 'Completed'].includes(r.status)) {
        map[r.wasteType].completed += 1;
      }
      map[r.wasteType].totalKg += parseQuantityNumber(r.quantity);
    });

    const distribution = Object.values(map).map((item) => ({
      ...item,
      totalKg: Math.round(item.totalKg * 10) / 10,
      percentage: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }));

    res.json({
      success: true,
      total,
      distribution,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Monthly and daily requests statistics
 * @route   GET /api/reports/monthly
 * @access  Private/Admin
 */
const getMonthlyReport = async (req, res, next) => {
  try {
    const { range = 'all', startDate, endDate } = req.query;
    const dateFilter = buildDateFilter(range, startDate, endDate);

    const requests = await WasteRequest.find(dateFilter).select('status createdAt quantity');

    // Group by Month (YYYY-MM)
    const monthlyMap = {};
    // Group by Day (YYYY-MM-DD)
    const dailyMap = {};

    requests.forEach((r) => {
      const d = new Date(r.createdAt);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const dayKey = d.toISOString().slice(0, 10);

      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = {
          month: monthKey,
          label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
          total: 0,
          completed: 0,
          pending: 0,
          inProgress: 0,
          totalKg: 0,
        };
      }
      monthlyMap[monthKey].total += 1;
      if (r.status === 'Completed') monthlyMap[monthKey].completed += 1;
      if (['Pending', 'Approved'].includes(r.status)) monthlyMap[monthKey].pending += 1;
      if (['Assigned', 'Pickup Scheduled', 'Collected'].includes(r.status)) {
        monthlyMap[monthKey].inProgress += 1;
      }
      if (['Collected', 'Completed'].includes(r.status)) {
        monthlyMap[monthKey].totalKg += parseQuantityNumber(r.quantity);
      }

      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = {
          date: dayKey,
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          total: 0,
          completed: 0,
          pending: 0,
        };
      }
      dailyMap[dayKey].total += 1;
      if (r.status === 'Completed') dailyMap[dayKey].completed += 1;
      if (['Pending', 'Approved'].includes(r.status)) dailyMap[dayKey].pending += 1;
    });

    const monthly = Object.values(monthlyMap).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
    const daily = Object.values(dailyMap).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    res.json({
      success: true,
      monthly,
      daily,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardReport,
  getWasteTypesReport,
  getMonthlyReport,
};
