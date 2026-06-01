const express = require('express');
const fireExtinguisherController = require('../controllers/fireExtinguisherController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { extinguisherValidators, paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', paginationValidators, validate, fireExtinguisherController.getAll);
router.get('/:id', extinguisherValidators.id, validate, fireExtinguisherController.getById);
router.post('/', authorize('ADMIN', 'INSPECTOR', 'CUSTOMER_SERVICE_OFFICER'), extinguisherValidators.create, validate, fireExtinguisherController.create);
router.put('/:id', authorize('ADMIN', 'INSPECTOR'), extinguisherValidators.update, validate, fireExtinguisherController.update);
router.delete('/:id', authorize('ADMIN'), extinguisherValidators.id, validate, fireExtinguisherController.delete);

module.exports = router;
