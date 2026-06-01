const { body, param, query } = require('express-validator');

const authValidators = {
  register: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('role').optional().isIn(['ADMIN', 'INSPECTOR', 'CUSTOMER_SERVICE_OFFICER']),
  ],
  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
};

const customerValidators = {
  create: [
    body('name').trim().notEmpty(),
    body('email').optional().isEmail(),
    body('phone').optional().trim(),
  ],
  update: [
    param('id').isUUID(),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
  ],
  id: [param('id').isUUID()],
};

const extinguisherValidators = {
  create: [
    body('extinguisherCode').trim().notEmpty(),
    body('type').trim().notEmpty(),
    body('capacity').trim().notEmpty(),
    body('expiryDate').isISO8601().toDate(),
    body('customerId').optional().isUUID(),
    body('manufactureDate').optional().isISO8601().toDate(),
    body('installationDate').optional().isISO8601().toDate(),
  ],
  update: [
    param('id').isUUID(),
    body('expiryDate').optional().isISO8601().toDate(),
  ],
  id: [param('id').isUUID()],
};

const inspectionValidators = {
  create: [
    body('extinguisherId').isUUID(),
    body('inspectionDate').isISO8601().toDate(),
    body('result').isIn(['PASS', 'FAIL', 'NEEDS_SERVICE', 'PENDING']),
    body('inspectorId').optional().isUUID(),
    body('nextInspectionDate').optional().isISO8601().toDate(),
  ],
  update: [param('id').isUUID()],
  id: [param('id').isUUID()],
};

const serviceRequestValidators = {
  create: [
    body('description').trim().notEmpty(),
    body('status').optional().isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    body('customerId').optional().isUUID(),
    body('extinguisherId').optional().isUUID(),
  ],
  update: [param('id').isUUID()],
  id: [param('id').isUUID()],
};

const notificationValidators = {
  create: [
    body('type').isIn(['EXPIRY_WARNING', 'EXPIRED', 'INSPECTION_DUE', 'SERVICE_UPDATE', 'SYSTEM']),
    body('title').trim().notEmpty(),
    body('message').trim().notEmpty(),
  ],
  update: [
    param('id').isUUID(),
    body('isRead').optional(),
    body('title').optional().trim().notEmpty(),
    body('message').optional().trim().notEmpty(),
  ],
  id: [param('id').isUUID()],
};

const paginationValidators = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

module.exports = {
  authValidators,
  customerValidators,
  extinguisherValidators,
  inspectionValidators,
  serviceRequestValidators,
  notificationValidators,
  paginationValidators,
};
