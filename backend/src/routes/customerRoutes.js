const express = require('express');
const customerController = require('../controllers/customerController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { customerValidators, paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /api/customers:
 *   get:
 *     summary: Get all customers
 *     tags: [Customers]
 */
router.get('/', paginationValidators, validate, customerController.getAll);
router.get('/:id', customerValidators.id, validate, customerController.getById);
router.post('/', authorize('ADMIN', 'CUSTOMER_SERVICE_OFFICER'), customerValidators.create, validate, customerController.create);
router.put('/:id', authorize('ADMIN', 'CUSTOMER_SERVICE_OFFICER'), customerValidators.update, validate, customerController.update);
router.delete('/:id', authorize('ADMIN'), customerValidators.id, validate, customerController.delete);

module.exports = router;
