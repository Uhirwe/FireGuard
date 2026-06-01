const { randomUUID } = require('crypto');
const { pool } = require('../config/database');

async function insertRow(table, data) {
  const id = randomUUID();
  const record = { id, ...data };
  const keys = Object.keys(record);
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
  const values = Object.values(record);

  await pool.query(
    `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`,
    values
  );

  const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  return result.rows[0];
}

async function updateRowById(table, id, setSql, params) {
  await pool.query(`UPDATE ${table} SET ${setSql} WHERE id = $1`, [id, ...params]);
  const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  return result.rows[0];
}

async function deleteRowById(table, id) {
  const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id]);
  const row = result.rows[0];
  if (row) {
    await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
  }
  return row;
}

function ilike(column, paramIndex) {
  return `LOWER(${column}) LIKE LOWER($${paramIndex})`;
}

module.exports = { insertRow, updateRowById, deleteRowById, ilike, randomUUID };
