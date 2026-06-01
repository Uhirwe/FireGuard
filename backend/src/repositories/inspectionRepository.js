const { pool } = require('../config/database');
const { insertRow, updateRowById, deleteRowById, ilike } = require('../utils/dbHelpers');

const inspectionRepository = {
  async findAll({ page = 1, limit = 10, search, result, extinguisherId, inspectorId, startDate, endDate }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(${ilike('fe.extinguisher_code', paramIndex)} OR ${ilike('i.notes', paramIndex)})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (result) {
      conditions.push(`i.result = $${paramIndex++}`);
      params.push(result);
    }
    if (extinguisherId) {
      conditions.push(`i.extinguisher_id = $${paramIndex++}`);
      params.push(extinguisherId);
    }
    if (inspectorId) {
      conditions.push(`i.inspector_id = $${paramIndex++}`);
      params.push(inspectorId);
    }
    if (startDate) {
      conditions.push(`i.inspection_date >= $${paramIndex++}`);
      params.push(startDate);
    }
    if (endDate) {
      conditions.push(`i.inspection_date <= $${paramIndex++}`);
      params.push(endDate);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(
      `SELECT COUNT(*) AS count FROM inspections i
       JOIN fire_extinguishers fe ON i.extinguisher_id = fe.id
       ${whereClause}`,
      params
    );

    params.push(limit, offset);
    const dataResult = await pool.query(
      `SELECT i.*, fe.extinguisher_code, fe.extinguisher_type,
              u.first_name AS inspector_first_name, u.last_name AS inspector_last_name
       FROM inspections i
       JOIN fire_extinguishers fe ON i.extinguisher_id = fe.id
       LEFT JOIN users u ON i.inspector_id = u.id
       ${whereClause}
       ORDER BY i.inspection_date DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: dataResult.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT i.*, fe.extinguisher_code, fe.extinguisher_type,
              u.first_name AS inspector_first_name, u.last_name AS inspector_last_name
       FROM inspections i
       JOIN fire_extinguishers fe ON i.extinguisher_id = fe.id
       LEFT JOIN users u ON i.inspector_id = u.id
       WHERE i.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create(data) {
    return insertRow('inspections', {
      extinguisher_id: data.extinguisherId,
      inspector_id: data.inspectorId,
      inspection_date: data.inspectionDate,
      result: data.result,
      notes: data.notes,
      next_inspection_date: data.nextInspectionDate,
    });
  },

  async update(id, data) {
    return updateRowById(
      'inspections',
      id,
      `extinguisher_id = COALESCE($2, extinguisher_id),
       inspector_id = COALESCE($3, inspector_id),
       inspection_date = COALESCE($4, inspection_date),
       result = COALESCE($5, result),
       notes = COALESCE($6, notes),
       next_inspection_date = COALESCE($7, next_inspection_date),
       updated_at = CURRENT_TIMESTAMP`,
      [data.extinguisherId, data.inspectorId, data.inspectionDate, data.result, data.notes, data.nextInspectionDate]
    );
  },

  async delete(id) {
    return deleteRowById('inspections', id);
  },

  async getReportStats(startDate, endDate) {
    const result = await pool.query(
      `SELECT result, CAST(COUNT(*) AS SIGNED) AS count
       FROM inspections
       WHERE inspection_date BETWEEN $1 AND $2
       GROUP BY result`,
      [startDate, endDate]
    );
    return result.rows;
  },

  async count() {
    const result = await pool.query('SELECT COUNT(*) AS count FROM inspections');
    return parseInt(result.rows[0].count, 10);
  },

  async getRecent(limit = 5) {
    const result = await pool.query(
      `SELECT i.*, fe.extinguisher_code
       FROM inspections i
       JOIN fire_extinguishers fe ON i.extinguisher_id = fe.id
       ORDER BY i.created_at DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },
};

module.exports = inspectionRepository;
