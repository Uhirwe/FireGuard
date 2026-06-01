const serviceRequestService = require('../services/serviceRequestService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const serviceRequestController = {
  getAll: asyncHandler(async (req, res) => {
    const { page, limit, search, status, priority, customerId, assignedTo } = req.query;
    const result = await serviceRequestService.getAll({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      search,
      status,
      priority,
      customerId,
      assignedTo,
    });
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req, res) => {
    const request = await serviceRequestService.getById(req.params.id);
    res.json({ success: true, data: request });
  }),

  create: asyncHandler(async (req, res) => {
    const request = await serviceRequestService.create(req.body, req.user.id, getIp(req));
    res.status(201).json({ success: true, data: request });
  }),

  update: asyncHandler(async (req, res) => {
    const request = await serviceRequestService.update(req.params.id, req.body, req.user.id, getIp(req));
    res.json({ success: true, data: request });
  }),

  delete: asyncHandler(async (req, res) => {
    await serviceRequestService.delete(req.params.id, req.user.id, getIp(req));
    res.json({ success: true, message: 'Service request deleted successfully' });
  }),
};

module.exports = serviceRequestController;
