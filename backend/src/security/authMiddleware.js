const jwt = require('jsonwebtoken');
const { UnauthorizedError, ForbiddenError } = require('../exceptions/AppError');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Access token required'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new UnauthorizedError());
  }
  if (!roles.includes(req.user.role)) {
    return next(new ForbiddenError('Insufficient permissions'));
  }
  next();
};

module.exports = { authenticate, authorize };
