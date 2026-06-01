const express = require('express');
const { dashboardController, reportController } = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

router.get('/stats', dashboardController.getStats);

const reportRouter = express.Router();
reportRouter.get('/expired', reportController.expiredExtinguishers);
reportRouter.get('/expiring-soon', reportController.expiringSoon);
reportRouter.get('/inspections', reportController.inspectionReport);
reportRouter.get('/services', reportController.serviceReport);
reportRouter.get('/notifications', reportController.notificationReport);
reportRouter.get('/audit-logs', authorize('ADMIN'), paginationValidators, validate, reportController.auditLogs);

module.exports = { dashboardRouter: router, reportRouter };
