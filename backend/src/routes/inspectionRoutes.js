const express = require('express');
const inspectionController = require('../controllers/inspectionController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { inspectionValidators, paginationValidators } = require('../dto/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', paginationValidators, validate, inspectionController.getAll);
router.get('/:id', inspectionValidators.id, validate, inspectionController.getById);
router.post('/', authorize('ADMIN', 'INSPECTOR'), inspectionValidators.create, validate, inspectionController.create);
router.put('/:id', authorize('ADMIN', 'INSPECTOR'), inspectionValidators.update, validate, inspectionController.update);
router.delete('/:id', authorize('ADMIN'), inspectionValidators.id, validate, inspectionController.delete);

module.exports = router;
