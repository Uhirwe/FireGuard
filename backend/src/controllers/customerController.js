const customerService = require('../services/customerService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const customerController = {
  getAll: asyncHandler(async (req, res) => {
    const { page, limit, search, isActive } = req.query;
    const result = await customerService.getAll({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      search,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    });
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req, res) => {
    const customer = await customerService.getById(req.params.id);
    res.json({ success: true, data: customer });
  }),

  create: asyncHandler(async (req, res) => {
    const customer = await customerService.create(req.body, req.user.id, getIp(req));
    res.status(201).json({ success: true, data: customer });
  }),

  update: asyncHandler(async (req, res) => {
    const customer = await customerService.update(req.params.id, req.body, req.user.id, getIp(req));
    res.json({ success: true, data: customer });
  }),

  delete: asyncHandler(async (req, res) => {
    await customerService.delete(req.params.id, req.user.id, getIp(req));
    res.json({ success: true, message: 'Customer deactivated successfully' });
  }),
};

module.exports = customerController;
