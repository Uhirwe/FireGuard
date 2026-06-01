const { pool } = require('../config/database');
const { insertRow, updateRowById, ilike } = require('../utils/dbHelpers');

const userRepository = {
  async findByEmail(email) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      'SELECT id, email, first_name, last_name, role, is_active, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  async create({ email, passwordHash, firstName, lastName, role }) {
    return insertRow('users', {
      email,
      password_hash: passwordHash,
      first_name: firstName,
      last_name: lastName,
      role,
    });
  },

  async findAll({ page = 1, limit = 10, search, role }) {
    const offset = (page - 1) * limit;
    const conditions = ['is_active = 1'];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(${ilike('first_name', paramIndex)} OR ${ilike('last_name', paramIndex)} OR ${ilike('email', paramIndex)})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (role) {
      conditions.push(`role = $${paramIndex++}`);
      params.push(role);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const countResult = await pool.query(`SELECT COUNT(*) AS count FROM users ${whereClause}`, params);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT id, email, first_name, last_name, role, is_active, created_at
       FROM users ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async update(id, { firstName, lastName, role, isActive }) {
    return updateRowById(
      'users',
      id,
      `first_name = COALESCE($2, first_name),
       last_name = COALESCE($3, last_name),
       role = COALESCE($4, role),
       is_active = COALESCE($5, is_active),
       updated_at = CURRENT_TIMESTAMP`,
      [firstName, lastName, role, isActive]
    );
  },
};

module.exports = userRepository;
