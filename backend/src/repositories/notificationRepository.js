const { pool } = require('../config/database');
const { insertRow, updateRowById, deleteRowById } = require('../utils/dbHelpers');

const notificationRepository = {
  async findAll({ page = 1, limit = 10, userId, type, isRead }) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (userId) {
      conditions.push(`(n.user_id = $${paramIndex} OR n.user_id IS NULL)`);
      params.push(userId);
      paramIndex++;
    }
    if (type) {
      conditions.push(`n.notification_type = $${paramIndex++}`);
      params.push(type);
    }
    if (isRead !== undefined) {
      conditions.push(`n.is_read = $${paramIndex++}`);
      params.push(isRead ? 1 : 0);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(`SELECT COUNT(*) AS count FROM notifications n ${whereClause}`, params);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT n.*, n.notification_type AS type, fe.extinguisher_code
       FROM notifications n
       LEFT JOIN fire_extinguishers fe ON n.extinguisher_id = fe.id
       ${whereClause}
       ORDER BY n.created_at DESC
       LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
      params
    );

    const total = parseInt(countResult.rows[0].count, 10);
    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT n.*, n.notification_type AS type, fe.extinguisher_code FROM notifications n
       LEFT JOIN fire_extinguishers fe ON n.extinguisher_id = fe.id
       WHERE n.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create(data) {
    return insertRow('notifications', {
      user_id: data.userId,
      extinguisher_id: data.extinguisherId,
      notification_type: data.type,
      title: data.title,
      message: data.message,
    });
  },

  async update(id, data) {
    const sets = [];
    const params = [];

    if (data.isRead !== undefined) {
      sets.push(`is_read = $${params.length + 2}`);
      params.push(data.isRead ? 1 : 0);
    }
    if (data.title !== undefined) {
      sets.push(`title = $${params.length + 2}`);
      params.push(data.title);
    }
    if (data.message !== undefined) {
      sets.push(`message = $${params.length + 2}`);
      params.push(data.message);
    }

    if (sets.length === 0) {
      return this.findById(id);
    }

    await updateRowById('notifications', id, sets.join(', '), params);
    return this.findById(id);
  },

  async delete(id) {
    return deleteRowById('notifications', id);
  },

  async markAllRead(userId) {
    await pool.query(
      'UPDATE notifications SET is_read = 1 WHERE (user_id = $1 OR user_id IS NULL) AND is_read = 0',
      [userId]
    );
  },

  async getUnreadCount(userId) {
    const result = await pool.query(
      'SELECT COUNT(*) AS count FROM notifications WHERE (user_id = $1 OR user_id IS NULL) AND is_read = 0',
      [userId]
    );
    return parseInt(result.rows[0].count, 10);
  },

  async existsForExtinguisher(extinguisherId, type) {
    const result = await pool.query(
      `SELECT id FROM notifications
       WHERE extinguisher_id = $1 AND notification_type = $2
         AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       LIMIT 1`,
      [extinguisherId, type]
    );
    return result.rows[0];
  },

  async getReportStats(startDate, endDate) {
    const result = await pool.query(
      `SELECT notification_type AS type, CAST(COUNT(*) AS SIGNED) AS count
       FROM notifications
       WHERE created_at BETWEEN $1 AND $2
       GROUP BY notification_type`,
      [startDate, endDate]
    );
    return result.rows;
  },
};

module.exports = notificationRepository;
