const dashboardService = require('../services/dashboardService');
const fireExtinguisherService = require('../services/fireExtinguisherService');
const inspectionService = require('../services/inspectionService');
const serviceRequestService = require('../services/serviceRequestService');
const notificationService = require('../services/notificationService');
const auditService = require('../services/auditService');
const { asyncHandler } = require('../middleware/errorHandler');

const dashboardController = {
  getStats: asyncHandler(async (req, res) => {
    const stats = await dashboardService.getStats(req.user.id);
    res.json({ success: true, data: stats });
  }),
};

const reportController = {
  expiredExtinguishers: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];
    const data = await fireExtinguisherService.getExpiredBetween(start, end);
    res.json({ success: true, data, filters: { startDate: start, endDate: end } });
  }),

  expiringSoon: asyncHandler(async (req, res) => {
    const data = await fireExtinguisherService.getExpiringSoon();
    res.json({ success: true, data });
  }),

  inspectionReport: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];
    const data = await inspectionService.getReport(start, end);
    res.json({ success: true, data, filters: { startDate: start, endDate: end } });
  }),

  serviceReport: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];
    const data = await serviceRequestService.getReport(start, end);
    res.json({ success: true, data, filters: { startDate: start, endDate: end } });
  }),

  notificationReport: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];
    const data = await notificationService.getReport(start, end);
    res.json({ success: true, data, filters: { startDate: start, endDate: end } });
  }),

  auditLogs: asyncHandler(async (req, res) => {
    const { page, limit, entityType, action, userId } = req.query;
    const result = await auditService.getLogs({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
      entityType,
      action,
      userId,
    });
    res.json({ success: true, ...result });
  }),
};

module.exports = { dashboardController, reportController };
