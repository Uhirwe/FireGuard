const serviceRequestRepository = require('../repositories/serviceRequestRepository');
const auditService = require('./auditService');
const { NotFoundError } = require('../exceptions/AppError');

const serviceRequestService = {
  async getAll(filters) {
    return serviceRequestRepository.findAll(filters);
  },

  async getById(id) {
    const request = await serviceRequestRepository.findById(id);
    if (!request) throw new NotFoundError('Service request not found');
    return request;
  },

  async create(data, userId, ipAddress) {
    const request = await serviceRequestRepository.create({
      ...data,
      requestedBy: data.requestedBy || userId,
    });

    await auditService.log({
      userId,
      action: 'CREATE',
      entityType: 'SERVICE_REQUEST',
      entityId: request.id,
      details: { status: request.status, priority: request.priority },
      ipAddress,
    });
    return serviceRequestRepository.findById(request.id);
  },

  async update(id, data, userId, ipAddress) {
    const request = await serviceRequestRepository.update(id, data);
    if (!request) throw new NotFoundError('Service request not found');

    await auditService.log({
      userId,
      action: 'UPDATE',
      entityType: 'SERVICE_REQUEST',
      entityId: id,
      details: data,
      ipAddress,
    });
    return serviceRequestRepository.findById(id);
  },

  async delete(id, userId, ipAddress) {
    const request = await serviceRequestRepository.delete(id);
    if (!request) throw new NotFoundError('Service request not found');
    await auditService.log({
      userId,
      action: 'DELETE',
      entityType: 'SERVICE_REQUEST',
      entityId: id,
      ipAddress,
    });
    return request;
  },

  async getReport(startDate, endDate) {
    return serviceRequestRepository.getReportStats(startDate, endDate);
  },
};

module.exports = serviceRequestService;
