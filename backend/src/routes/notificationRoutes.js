const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { notificationValidators, paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', paginationValidators, validate, notificationController.getAll);
router.get('/unread-count', notificationController.unreadCount);
router.patch('/mark-all-read', notificationController.markAllRead);
router.get('/:id', notificationValidators.id, validate, notificationController.getById);
router.post('/', authorize('ADMIN'), notificationValidators.create, validate, notificationController.create);
router.put('/:id', notificationValidators.update, validate, notificationController.update);
router.delete('/:id', authorize('ADMIN'), notificationValidators.id, validate, notificationController.delete);

module.exports = router;
