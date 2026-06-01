const inspectionService = require('../services/inspectionService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const inspectionController = {
  getAll: asyncHandler(async (req, res) => {
    const { page, limit, search, result, extinguisherId, inspectorId, startDate, endDate } = req.query;
    const filters = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      search,
      result,
      extinguisherId,
      inspectorId,
      startDate,
      endDate,
    };
    const data = await inspectionService.getAll(filters);
    res.json({ success: true, ...data });
  }),

  getById: asyncHandler(async (req, res) => {
    const inspection = await inspectionService.getById(req.params.id);
    res.json({ success: true, data: inspection });
  }),

  create: asyncHandler(async (req, res) => {
    const inspection = await inspectionService.create(req.body, req.user.id, getIp(req));
    res.status(201).json({ success: true, data: inspection });
  }),

  update: asyncHandler(async (req, res) => {
    const inspection = await inspectionService.update(req.params.id, req.body, req.user.id, getIp(req));
    res.json({ success: true, data: inspection });
  }),

  delete: asyncHandler(async (req, res) => {
    await inspectionService.delete(req.params.id, req.user.id, getIp(req));
    res.json({ success: true, message: 'Inspection deleted successfully' });
  }),
};

module.exports = inspectionController;
