const inspectionRepository = require('../repositories/inspectionRepository');
const fireExtinguisherRepository = require('../repositories/fireExtinguisherRepository');
const auditService = require('./auditService');
const { NotFoundError } = require('../exceptions/AppError');

const inspectionService = {
  async getAll(filters) {
    return inspectionRepository.findAll(filters);
  },

  async getById(id) {
    const inspection = await inspectionRepository.findById(id);
    if (!inspection) throw new NotFoundError('Inspection not found');
    return inspection;
  },

  async create(data, userId, ipAddress) {
    const extinguisher = await fireExtinguisherRepository.findById(data.extinguisherId);
    if (!extinguisher) throw new NotFoundError('Fire extinguisher not found');

    const inspection = await inspectionRepository.create({
      ...data,
      inspectorId: data.inspectorId || userId,
    });

    if (data.result === 'NEEDS_SERVICE') {
      await fireExtinguisherRepository.update(data.extinguisherId, { status: 'UNDER_MAINTENANCE' });
    }

    await auditService.log({
      userId,
      action: 'CREATE',
      entityType: 'INSPECTION',
      entityId: inspection.id,
      details: { extinguisherId: data.extinguisherId, result: data.result },
      ipAddress,
    });
    return inspectionRepository.findById(inspection.id);
  },

  async update(id, data, userId, ipAddress) {
    const inspection = await inspectionRepository.update(id, data);
    if (!inspection) throw new NotFoundError('Inspection not found');

    await auditService.log({
      userId,
      action: 'UPDATE',
      entityType: 'INSPECTION',
      entityId: id,
      details: data,
      ipAddress,
    });
    return inspectionRepository.findById(id);
  },

  async delete(id, userId, ipAddress) {
    const inspection = await inspectionRepository.delete(id);
    if (!inspection) throw new NotFoundError('Inspection not found');
    await auditService.log({
      userId,
      action: 'DELETE',
      entityType: 'INSPECTION',
      entityId: id,
      ipAddress,
    });
    return inspection;
  },

  async getReport(startDate, endDate) {
    return inspectionRepository.getReportStats(startDate, endDate);
  },
};

module.exports = inspectionService;
