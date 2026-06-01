const fireExtinguisherRepository = require('../repositories/fireExtinguisherRepository');
const notificationRepository = require('../repositories/notificationRepository');
const auditService = require('./auditService');
const { NotFoundError, ValidationError } = require('../exceptions/AppError');

const fireExtinguisherService = {
  async getAll(filters) {
    return fireExtinguisherRepository.findAll(filters);
  },

  async getById(id) {
    const extinguisher = await fireExtinguisherRepository.findById(id);
    if (!extinguisher) throw new NotFoundError('Fire extinguisher not found');
    return extinguisher;
  },

  async create(data, userId, ipAddress) {
    const existing = await fireExtinguisherRepository.findByCode(data.extinguisherCode);
    if (existing) throw new ValidationError('Extinguisher code already exists');

    const extinguisher = await fireExtinguisherRepository.create(data);

    if (['EXPIRING_SOON', 'EXPIRED'].includes(extinguisher.status)) {
      await this.createExpiryNotification(extinguisher);
    }

    await auditService.log({
      userId,
      action: 'CREATE',
      entityType: 'FIRE_EXTINGUISHER',
      entityId: extinguisher.id,
      details: { code: extinguisher.extinguisher_code },
      ipAddress,
    });
    return extinguisher;
  },

  async update(id, data, userId, ipAddress) {
    const extinguisher = await fireExtinguisherRepository.update(id, data);
    if (!extinguisher) throw new NotFoundError('Fire extinguisher not found');

    if (['EXPIRING_SOON', 'EXPIRED'].includes(extinguisher.status)) {
      await this.createExpiryNotification(extinguisher);
    }

    await auditService.log({
      userId,
      action: 'UPDATE',
      entityType: 'FIRE_EXTINGUISHER',
      entityId: id,
      details: data,
      ipAddress,
    });
    return extinguisher;
  },

  async delete(id, userId, ipAddress) {
    const extinguisher = await fireExtinguisherRepository.delete(id);
    if (!extinguisher) throw new NotFoundError('Fire extinguisher not found');
    await auditService.log({
      userId,
      action: 'DELETE',
      entityType: 'FIRE_EXTINGUISHER',
      entityId: id,
      ipAddress,
    });
    return extinguisher;
  },

  async createExpiryNotification(extinguisher) {
    const type = extinguisher.status === 'EXPIRED' ? 'EXPIRED' : 'EXPIRY_WARNING';
    const existing = await notificationRepository.existsForExtinguisher(extinguisher.id, type);
    if (existing) return;

    const title = extinguisher.status === 'EXPIRED'
      ? `Extinguisher ${extinguisher.extinguisher_code} has expired`
      : `Extinguisher ${extinguisher.extinguisher_code} expiring soon`;

    const message = extinguisher.status === 'EXPIRED'
      ? `Fire extinguisher ${extinguisher.extinguisher_code} expired on ${extinguisher.expiry_date}. Immediate replacement required.`
      : `Fire extinguisher ${extinguisher.extinguisher_code} will expire on ${extinguisher.expiry_date}. Schedule inspection or replacement.`;

    await notificationRepository.create({
      userId: null,
      extinguisherId: extinguisher.id,
      type,
      title,
      message,
    });
  },

  async updateStatusesAndNotify() {
    const updated = await fireExtinguisherRepository.updateStatuses();
    for (const extinguisher of updated.rows) {
      await this.createExpiryNotification(extinguisher);
    }
    return updated.rows.length;
  },

  async getExpiredBetween(startDate, endDate) {
    return fireExtinguisherRepository.getExpiredBetween(startDate, endDate);
  },

  async getExpiringSoon() {
    return fireExtinguisherRepository.getExpiringSoon();
  },
};

module.exports = fireExtinguisherService;
