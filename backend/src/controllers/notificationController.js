const notificationService = require('../services/notificationService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const notificationController = {
  getAll: asyncHandler(async (req, res) => {
    const { page, limit, type, isRead } = req.query;
    const result = await notificationService.getAll({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      userId: req.user.id,
      type,
      isRead: isRead !== undefined ? isRead === 'true' : undefined,
    });
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req, res) => {
    const notification = await notificationService.getById(req.params.id);
    res.json({ success: true, data: notification });
  }),

  create: asyncHandler(async (req, res) => {
    const notification = await notificationService.create(req.body, req.user.id, getIp(req));
    res.status(201).json({ success: true, data: notification });
  }),

  update: asyncHandler(async (req, res) => {
    const body = { ...req.body };
    if (body.isRead !== undefined) {
      body.isRead = body.isRead === true || body.isRead === 'true' || body.isRead === 1;
    }
    const notification = await notificationService.update(req.params.id, body, req.user.id, getIp(req));
    res.json({ success: true, data: notification });
  }),

  delete: asyncHandler(async (req, res) => {
    await notificationService.delete(req.params.id, req.user.id, getIp(req));
    res.json({ success: true, message: 'Notification deleted successfully' });
  }),

  markAllRead: asyncHandler(async (req, res) => {
    await notificationService.markAllRead(req.user.id);
    res.json({ success: true, message: 'All notifications marked as read' });
  }),

  unreadCount: asyncHandler(async (req, res) => {
    const count = await notificationService.getUnreadCount(req.user.id);
    res.json({ success: true, data: { count } });
  }),
};

module.exports = notificationController;
