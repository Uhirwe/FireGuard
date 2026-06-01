const notificationRepository = require('../repositories/notificationRepository');
const auditService = require('./auditService');
const { NotFoundError } = require('../exceptions/AppError');

const notificationService = {
  async getAll(filters) {
    return notificationRepository.findAll(filters);
  },

  async getById(id) {
    const notification = await notificationRepository.findById(id);
    if (!notification) throw new NotFoundError('Notification not found');
    return notification;
  },

  async create(data, userId, ipAddress) {
    const notification = await notificationRepository.create(data);
    await auditService.log({
      userId,
      action: 'CREATE',
      entityType: 'NOTIFICATION',
      entityId: notification.id,
      details: { type: data.type },
      ipAddress,
    });
    return notification;
  },

  async update(id, data, userId, ipAddress) {
    const notification = await notificationRepository.update(id, data);
    if (!notification) throw new NotFoundError('Notification not found');
    await auditService.log({
      userId,
      action: 'UPDATE',
      entityType: 'NOTIFICATION',
      entityId: id,
      details: data,
      ipAddress,
    });
    return notification;
  },

  async delete(id, userId, ipAddress) {
    const notification = await notificationRepository.delete(id);
    if (!notification) throw new NotFoundError('Notification not found');
    await auditService.log({
      userId,
      action: 'DELETE',
      entityType: 'NOTIFICATION',
      entityId: id,
      ipAddress,
    });
    return notification;
  },

  async markAllRead(userId) {
    await notificationRepository.markAllRead(userId);
  },

  async getUnreadCount(userId) {
    return notificationRepository.getUnreadCount(userId);
  },

  async getReport(startDate, endDate) {
    return notificationRepository.getReportStats(startDate, endDate);
  },
};

module.exports = notificationService;
