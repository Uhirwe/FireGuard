const { pool } = require('../config/database');
const { insertRow, updateRowById, deleteRowById, ilike } = require('../utils/dbHelpers');

const serviceRequestRepository = {
  async findAll({ page = 1, limit = 10, search, status, priority, customerId, assignedTo }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(${ilike('sr.description', paramIndex)} OR ${ilike('fe.extinguisher_code', paramIndex)})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (status) {
      conditions.push(`sr.status = $${paramIndex++}`);
      params.push(status);
    }
    if (priority) {
      conditions.push(`sr.priority = $${paramIndex++}`);
      params.push(priority);
    }
    if (customerId) {
      conditions.push(`sr.customer_id = $${paramIndex++}`);
      params.push(customerId);
    }
    if (assignedTo) {
      conditions.push(`sr.assigned_to = $${paramIndex++}`);
      params.push(assignedTo);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(
      `SELECT COUNT(*) AS count FROM service_requests sr
       LEFT JOIN fire_extinguishers fe ON sr.extinguisher_id = fe.id
       ${whereClause}`,
      params
    );

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT sr.*, c.name AS customer_name, fe.extinguisher_code,
              ru.first_name AS requester_first_name, ru.last_name AS requester_last_name,
              au.first_name AS assignee_first_name, au.last_name AS assignee_last_name
       FROM service_requests sr
       LEFT JOIN customers c ON sr.customer_id = c.id
       LEFT JOIN fire_extinguishers fe ON sr.extinguisher_id = fe.id
       LEFT JOIN users ru ON sr.requested_by = ru.id
       LEFT JOIN users au ON sr.assigned_to = au.id
       ${whereClause}
       ORDER BY sr.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT sr.*, c.name AS customer_name, fe.extinguisher_code,
              ru.first_name AS requester_first_name, ru.last_name AS requester_last_name,
              au.first_name AS assignee_first_name, au.last_name AS assignee_last_name
       FROM service_requests sr
       LEFT JOIN customers c ON sr.customer_id = c.id
       LEFT JOIN fire_extinguishers fe ON sr.extinguisher_id = fe.id
       LEFT JOIN users ru ON sr.requested_by = ru.id
       LEFT JOIN users au ON sr.assigned_to = au.id
       WHERE sr.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create(data) {
    return insertRow('service_requests', {
      customer_id: data.customerId,
      extinguisher_id: data.extinguisherId,
      requested_by: data.requestedBy,
      assigned_to: data.assignedTo,
      status: data.status || 'OPEN',
      priority: data.priority || 'MEDIUM',
      description: data.description,
    });
  },

  async update(id, data) {
    const resolvedAt = data.status === 'RESOLVED' ? new Date() : data.resolvedAt;
    return updateRowById(
      'service_requests',
      id,
      `customer_id = COALESCE($2, customer_id),
       extinguisher_id = COALESCE($3, extinguisher_id),
       assigned_to = COALESCE($4, assigned_to),
       status = COALESCE($5, status),
       priority = COALESCE($6, priority),
       description = COALESCE($7, description),
       resolution_notes = COALESCE($8, resolution_notes),
       resolved_at = COALESCE($9, resolved_at),
       updated_at = CURRENT_TIMESTAMP`,
      [data.customerId, data.extinguisherId, data.assignedTo, data.status, data.priority, data.description, data.resolutionNotes, resolvedAt]
    );
  },

  async delete(id) {
    return deleteRowById('service_requests', id);
  },

  async getReportStats(startDate, endDate) {
    const result = await pool.query(
      `SELECT status, priority, CAST(COUNT(*) AS SIGNED) AS count
       FROM service_requests
       WHERE created_at BETWEEN $1 AND $2
       GROUP BY status, priority`,
      [startDate, endDate]
    );
    return result.rows;
  },

  async countByStatus() {
    const result = await pool.query(
      `SELECT status, CAST(COUNT(*) AS SIGNED) AS count FROM service_requests GROUP BY status`
    );
    return result.rows;
  },

  async count() {
    const result = await pool.query('SELECT COUNT(*) AS count FROM service_requests');
    return parseInt(result.rows[0].count, 10);
  },
};

module.exports = serviceRequestRepository;
