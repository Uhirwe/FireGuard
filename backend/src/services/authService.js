const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const { generateToken } = require('../security/jwtService');
const auditService = require('./auditService');
const { UnauthorizedError, ValidationError, NotFoundError } = require('../exceptions/AppError');

const authService = {
  async register({ email, password, firstName, lastName, role }, ipAddress) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new ValidationError('Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
      role: role || 'CUSTOMER_SERVICE_OFFICER',
    });

    await auditService.log({
      userId: user.id,
      action: 'REGISTER',
      entityType: 'USER',
      entityId: user.id,
      details: { email },
      ipAddress,
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return { user, token };
  },

  async login({ email, password }, ipAddress) {
    const user = await userRepository.findByEmail(email);
    if (!user || !user.is_active) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    await auditService.log({
      userId: user.id,
      action: 'LOGIN',
      entityType: 'USER',
      entityId: user.id,
      ipAddress,
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      token,
    };
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return user;
  },
};

module.exports = authService;
