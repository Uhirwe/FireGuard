const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../security/authMiddleware');
const { validate } = require('../middleware/errorHandler');
const { authValidators } = require('../dto/validators');

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     security: []
 */
router.post('/register', authValidators.register, validate, authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     security: []
 */
router.post('/login', authValidators.login, validate, authController.login);

router.get('/profile', authenticate, authController.profile);

module.exports = router;
