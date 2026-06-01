const mysql = require('mysql2/promise');
require('dotenv').config();

const mysqlPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_NAME || 'fire_extinguisher_db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

function convertPlaceholders(sql) {
  return sql.replace(/\$(\d+)/g, '?');
}

/** mysql2 rejects undefined bind values; convert to SQL NULL */
function sanitizeParams(params) {
  return params.map((value) => (value === undefined ? null : value));
}

const pool = {
  async query(sql, params = []) {
    const [rows] = await mysqlPool.execute(convertPlaceholders(sql), sanitizeParams(params));
    return { rows: Array.isArray(rows) ? rows : [] };
  },

  async end() {
    await mysqlPool.end();
  },
};

module.exports = { pool, mysqlPool };
