const customerRepository = require('../repositories/customerRepository');
const auditService = require('./auditService');
const { NotFoundError } = require('../exceptions/AppError');

const customerService = {
  async getAll(filters) {
    return customerRepository.findAll(filters);
  },

  async getById(id) {
    const customer = await customerRepository.findById(id);
    if (!customer) throw new NotFoundError('Customer not found');
    return customer;
  },

  async create(data, userId, ipAddress) {
    const customer = await customerRepository.create(data);
    await auditService.log({
      userId,
      action: 'CREATE',
      entityType: 'CUSTOMER',
      entityId: customer.id,
      details: { name: customer.name },
      ipAddress,
    });
    return customer;
  },

  async update(id, data, userId, ipAddress) {
    const customer = await customerRepository.update(id, data);
    if (!customer) throw new NotFoundError('Customer not found');
    await auditService.log({
      userId,
      action: 'UPDATE',
      entityType: 'CUSTOMER',
      entityId: id,
      details: data,
      ipAddress,
    });
    return customer;
  },

  async delete(id, userId, ipAddress) {
    const customer = await customerRepository.delete(id);
    if (!customer) throw new NotFoundError('Customer not found');
    await auditService.log({
      userId,
      action: 'DELETE',
      entityType: 'CUSTOMER',
      entityId: id,
      ipAddress,
    });
    return customer;
  },
};

module.exports = customerService;
