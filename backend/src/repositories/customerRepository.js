const { pool } = require('../config/database');
const { insertRow, updateRowById, ilike } = require('../utils/dbHelpers');

const customerRepository = {
  async findAll({ page = 1, limit = 10, search, isActive }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(${ilike('c.name', paramIndex)} OR ${ilike('c.email', paramIndex)} OR ${ilike('c.contact_person', paramIndex)})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (isActive !== undefined) {
      conditions.push(`c.is_active = $${paramIndex++}`);
      params.push(isActive ? 1 : 0);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(`SELECT COUNT(*) AS count FROM customers c ${whereClause}`, params);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT c.*, COUNT(fe.id) AS extinguisher_count
       FROM customers c
       LEFT JOIN fire_extinguishers fe ON fe.customer_id = c.id
       ${whereClause}
       GROUP BY c.id
       ORDER BY c.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT c.*, COUNT(fe.id) AS extinguisher_count
       FROM customers c
       LEFT JOIN fire_extinguishers fe ON fe.customer_id = c.id
       WHERE c.id = $1
       GROUP BY c.id`,
      [id]
    );
    return result.rows[0];
  },

  async create(data) {
    return insertRow('customers', {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      zip_code: data.zipCode,
      contact_person: data.contactPerson,
    });
  },

  async update(id, data) {
    return updateRowById(
      'customers',
      id,
      `name = COALESCE($2, name),
       email = COALESCE($3, email),
       phone = COALESCE($4, phone),
       address = COALESCE($5, address),
       city = COALESCE($6, city),
       state = COALESCE($7, state),
       zip_code = COALESCE($8, zip_code),
       contact_person = COALESCE($9, contact_person),
       is_active = COALESCE($10, is_active),
       updated_at = CURRENT_TIMESTAMP`,
      [data.name, data.email, data.phone, data.address, data.city, data.state, data.zipCode, data.contactPerson, data.isActive]
    );
  },

  async delete(id) {
    return updateRowById(
      'customers',
      id,
      'is_active = 0, updated_at = CURRENT_TIMESTAMP',
      []
    );
  },

  async count() {
    const result = await pool.query('SELECT COUNT(*) AS count FROM customers WHERE is_active = 1');
    return parseInt(result.rows[0].count, 10);
  },
};

module.exports = customerRepository;
