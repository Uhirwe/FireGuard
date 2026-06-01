const fireExtinguisherService = require('../services/fireExtinguisherService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const fireExtinguisherController = {
  getAll: asyncHandler(async (req, res) => {
    const { page, limit, search, status, customerId, type } = req.query;
    const result = await fireExtinguisherService.getAll({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      search,
      status,
      customerId,
      type,
    });
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req, res) => {
    const extinguisher = await fireExtinguisherService.getById(req.params.id);
    res.json({ success: true, data: extinguisher });
  }),

  create: asyncHandler(async (req, res) => {
    const extinguisher = await fireExtinguisherService.create(req.body, req.user.id, getIp(req));
    res.status(201).json({ success: true, data: extinguisher });
  }),

  update: asyncHandler(async (req, res) => {
    const extinguisher = await fireExtinguisherService.update(req.params.id, req.body, req.user.id, getIp(req));
    res.json({ success: true, data: extinguisher });
  }),

  delete: asyncHandler(async (req, res) => {
    await fireExtinguisherService.delete(req.params.id, req.user.id, getIp(req));
    res.json({ success: true, message: 'Fire extinguisher deleted successfully' });
  }),
};

module.exports = fireExtinguisherController;
