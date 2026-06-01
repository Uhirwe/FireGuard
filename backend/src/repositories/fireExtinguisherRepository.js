const { pool } = require('../config/database');
const { insertRow, updateRowById, deleteRowById, ilike } = require('../utils/dbHelpers');

const computeStatus = (expiryDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'EXPIRED';
  if (diffDays <= 30) return 'EXPIRING_SOON';
  return 'ACTIVE';
};

const fireExtinguisherRepository = {
  computeStatus,

  async findAll({ page = 1, limit = 10, search, status, customerId, type }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(${ilike('fe.extinguisher_code', paramIndex)} OR ${ilike('fe.extinguisher_type', paramIndex)} OR ${ilike('fe.location', paramIndex)})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (status) {
      conditions.push(`fe.status = $${paramIndex++}`);
      params.push(status);
    }
    if (customerId) {
      conditions.push(`fe.customer_id = $${paramIndex++}`);
      params.push(customerId);
    }
    if (type) {
      conditions.push(`${ilike('fe.extinguisher_type', paramIndex)}`);
      params.push(`%${type}%`);
      paramIndex++;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(`SELECT COUNT(*) AS count FROM fire_extinguishers fe ${whereClause}`, params);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT fe.*, fe.extinguisher_type AS type, c.name AS customer_name
       FROM fire_extinguishers fe
       LEFT JOIN customers c ON fe.customer_id = c.id
       ${whereClause}
       ORDER BY fe.expiry_date ASC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT fe.*, fe.extinguisher_type AS type, c.name AS customer_name
       FROM fire_extinguishers fe
       LEFT JOIN customers c ON fe.customer_id = c.id
       WHERE fe.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async findByCode(code) {
    const result = await pool.query('SELECT * FROM fire_extinguishers WHERE extinguisher_code = $1', [code]);
    return result.rows[0];
  },

  async create(data) {
    const status = computeStatus(data.expiryDate);
    return insertRow('fire_extinguishers', {
      customer_id: data.customerId,
      extinguisher_code: data.extinguisherCode,
      extinguisher_type: data.type,
      capacity: data.capacity,
      location: data.location,
      manufacture_date: data.manufactureDate,
      installation_date: data.installationDate,
      expiry_date: data.expiryDate,
      status,
      notes: data.notes,
    });
  },

  async update(id, data) {
    let status = data.status;
    if (data.expiryDate) {
      status = computeStatus(data.expiryDate);
    }

    return updateRowById(
      'fire_extinguishers',
      id,
      `customer_id = COALESCE($2, customer_id),
       extinguisher_code = COALESCE($3, extinguisher_code),
       extinguisher_type = COALESCE($4, extinguisher_type),
       capacity = COALESCE($5, capacity),
       location = COALESCE($6, location),
       manufacture_date = COALESCE($7, manufacture_date),
       installation_date = COALESCE($8, installation_date),
       expiry_date = COALESCE($9, expiry_date),
       status = COALESCE($10, status),
       notes = COALESCE($11, notes),
       updated_at = CURRENT_TIMESTAMP`,
      [data.customerId, data.extinguisherCode, data.type, data.capacity, data.location, data.manufactureDate, data.installationDate, data.expiryDate, status, data.notes]
    );
  },

  async delete(id) {
    return deleteRowById('fire_extinguishers', id);
  },

  async updateStatuses() {
    await pool.query(`
      UPDATE fire_extinguishers SET status = 'EXPIRED', updated_at = CURRENT_TIMESTAMP
      WHERE expiry_date < CURDATE() AND status NOT IN ('EXPIRED', 'DECOMMISSIONED')
    `);

    await pool.query(`
      UPDATE fire_extinguishers SET status = 'EXPIRING_SOON', updated_at = CURRENT_TIMESTAMP
      WHERE expiry_date >= CURDATE() AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        AND status NOT IN ('EXPIRING_SOON', 'EXPIRED', 'DECOMMISSIONED')
    `);

    await pool.query(`
      UPDATE fire_extinguishers SET status = 'ACTIVE', updated_at = CURRENT_TIMESTAMP
      WHERE expiry_date > DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        AND status IN ('EXPIRING_SOON', 'ACTIVE')
    `);

    return pool.query(`
      SELECT * FROM fire_extinguishers
      WHERE status IN ('EXPIRING_SOON', 'EXPIRED')
        AND updated_at >= NOW() - INTERVAL 1 MINUTE
    `);
  },

  async getStatusCounts() {
    const result = await pool.query(`
      SELECT status, CAST(COUNT(*) AS SIGNED) AS count
      FROM fire_extinguishers
      GROUP BY status
    `);
    return result.rows;
  },

  async getExpiredBetween(startDate, endDate) {
    const result = await pool.query(
      `SELECT fe.*, fe.extinguisher_type AS type, c.name AS customer_name
       FROM fire_extinguishers fe
       LEFT JOIN customers c ON fe.customer_id = c.id
       WHERE fe.status = 'EXPIRED'
         AND fe.expiry_date BETWEEN $1 AND $2
       ORDER BY fe.expiry_date DESC`,
      [startDate, endDate]
    );
    return result.rows;
  },

  async getExpiringSoon() {
    const result = await pool.query(
      `SELECT fe.*, fe.extinguisher_type AS type, c.name AS customer_name,
              DATEDIFF(fe.expiry_date, CURDATE()) AS days_until_expiry
       FROM fire_extinguishers fe
       LEFT JOIN customers c ON fe.customer_id = c.id
       WHERE fe.status = 'EXPIRING_SOON'
       ORDER BY fe.expiry_date ASC`
    );
    return result.rows;
  },

  async count() {
    const result = await pool.query('SELECT COUNT(*) AS count FROM fire_extinguishers');
    return parseInt(result.rows[0].count, 10);
  },
};

module.exports = fireExtinguisherRepository;
