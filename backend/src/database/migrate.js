const fs = require('fs');
const path = require('path');
const { pool } = require('../config/database');

async function migrate() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  const statements = schema
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  try {
    for (const statement of statements) {
      await pool.query(statement);
    }
    console.log('MySQL database migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error.message);
    if (error.sql) console.error('SQL:', error.sql.substring(0, 200));
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
