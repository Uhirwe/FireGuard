const auditLogRepository = require('../repositories/auditLogRepository');

const auditService = {
  async log({ userId, action, entityType, entityId, details, ipAddress }) {
    return auditLogRepository.create({
      userId,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
    });
  },

  async getLogs(filters) {
    return auditLogRepository.findAll(filters);
  },
};

module.exports = auditService;
