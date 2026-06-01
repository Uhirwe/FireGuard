const authService = require('../services/authService');
const { asyncHandler } = require('../middleware/errorHandler');

const getIp = (req) => req.ip || req.connection?.remoteAddress;

const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body, getIp(req));
    res.status(201).json({ success: true, data: result });
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, getIp(req));
    res.json({ success: true, data: result });
  }),

  profile: asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id);
    res.json({ success: true, data: user });
  }),
};

module.exports = authController;
