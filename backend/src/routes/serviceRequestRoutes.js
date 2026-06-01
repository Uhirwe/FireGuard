const express = require('express');
const serviceRequestController = require('../controllers/serviceRequestController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { serviceRequestValidators, paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', paginationValidators, validate, serviceRequestController.getAll);
router.get('/:id', serviceRequestValidators.id, validate, serviceRequestController.getById);
router.post('/', authorize('ADMIN', 'CUSTOMER_SERVICE_OFFICER', 'INSPECTOR'), serviceRequestValidators.create, validate, serviceRequestController.create);
router.put('/:id', authorize('ADMIN', 'CUSTOMER_SERVICE_OFFICER', 'INSPECTOR'), serviceRequestValidators.update, validate, serviceRequestController.update);
router.delete('/:id', authorize('ADMIN'), serviceRequestValidators.id, validate, serviceRequestController.delete);

module.exports = router;
