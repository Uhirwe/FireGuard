const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
const { randomUUID } = require('../utils/dbHelpers');

async function seed() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  try {
    const users = [
      { email: 'admin@fireguard.com', first: 'System', last: 'Admin', role: 'ADMIN' },
      { email: 'inspector@fireguard.com', first: 'John', last: 'Inspector', role: 'INSPECTOR' },
      { email: 'cs@fireguard.com', first: 'Sarah', last: 'Officer', role: 'CUSTOMER_SERVICE_OFFICER' },
    ];

    for (const u of users) {
      await pool.query(
        `INSERT IGNORE INTO users (id, email, password_hash, first_name, last_name, role)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [randomUUID(), u.email, passwordHash, u.first, u.last, u.role]
      );
    }

    const customerData = [
      ['Acme Corporation', 'contact@acme.com', '555-0101', '123 Business Park', 'New York', 'NY', '10001', 'Jane Doe'],
      ['SafeBuild Industries', 'info@safebuild.com', '555-0102', '456 Industrial Ave', 'Chicago', 'IL', '60601', 'Mike Johnson'],
      ['Metro Office Complex', 'admin@metro.com', '555-0103', '789 Downtown Blvd', 'Los Angeles', 'CA', '90001', 'Lisa Chen'],
    ];

    for (const c of customerData) {
      await pool.query(
        `INSERT IGNORE INTO customers (id, name, email, phone, address, city, state, zip_code, contact_person)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [randomUUID(), ...c]
      );
    }

    const customers = await pool.query('SELECT id FROM customers LIMIT 3');
    if (customers.rows.length > 0) {
      const c1 = customers.rows[0].id;
      const c2 = customers.rows[1]?.id || c1;
      const c3 = customers.rows[2]?.id || c1;

      const today = new Date();
      const formatDate = (d) => d.toISOString().split('T')[0];

      const in60Days = new Date(today);
      in60Days.setDate(in60Days.getDate() + 60);
      const in20Days = new Date(today);
      in20Days.setDate(in20Days.getDate() + 20);
      const past10Days = new Date(today);
      past10Days.setDate(past10Days.getDate() - 10);
      const in90Days = new Date(today);
      in90Days.setDate(in90Days.getDate() + 90);

      const extinguishers = [
        [c1, 'FE-001', 'ABC Dry Chemical', '5kg', 'Floor 1 - Lobby', '2020-01-15', '2020-02-01', formatDate(in60Days), 'ACTIVE'],
        [c1, 'FE-002', 'CO2', '2kg', 'Floor 2 - Kitchen', '2019-06-10', '2019-07-01', formatDate(in20Days), 'EXPIRING_SOON'],
        [c2, 'FE-003', 'Water Mist', '6L', 'Warehouse A', '2018-03-20', '2018-04-01', formatDate(past10Days), 'EXPIRED'],
        [c2, 'FE-004', 'Foam', '9L', 'Warehouse B', '2021-08-05', '2021-09-01', formatDate(in90Days), 'ACTIVE'],
        [c3, 'FE-005', 'ABC Dry Chemical', '10kg', 'Parking Garage', '2020-11-12', '2020-12-01', formatDate(in60Days), 'ACTIVE'],
      ];

      for (const e of extinguishers) {
        await pool.query(
          `INSERT IGNORE INTO fire_extinguishers (id, customer_id, extinguisher_code, extinguisher_type, capacity, location, manufacture_date, installation_date, expiry_date, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [randomUUID(), ...e]
        );
      }

      const extRows = await pool.query('SELECT id FROM fire_extinguishers LIMIT 5');
      const inspector = await pool.query("SELECT id FROM users WHERE role = 'INSPECTOR' LIMIT 1");
      const csOfficer = await pool.query("SELECT id FROM users WHERE role = 'CUSTOMER_SERVICE_OFFICER' LIMIT 1");

      if (extRows.rows.length > 0 && inspector.rows.length > 0) {
        const inspId = inspector.rows[0].id;
        const csId = csOfficer.rows[0]?.id;
        const ext1 = extRows.rows[0].id;
        const ext2 = extRows.rows[1]?.id || ext1;

        await pool.query(
          `INSERT INTO inspections (id, extinguisher_id, inspector_id, inspection_date, result, notes, next_inspection_date)
           VALUES ($1, $2, $3, DATE_SUB(CURDATE(), INTERVAL 30 DAY), 'PASS', 'All checks passed', DATE_ADD(CURDATE(), INTERVAL 335 DAY))`,
          [randomUUID(), ext1, inspId]
        );

        await pool.query(
          `INSERT INTO inspections (id, extinguisher_id, inspector_id, inspection_date, result, notes, next_inspection_date)
           VALUES ($1, $2, $3, DATE_SUB(CURDATE(), INTERVAL 15 DAY), 'NEEDS_SERVICE', 'Pressure gauge low', DATE_ADD(CURDATE(), INTERVAL 30 DAY))`,
          [randomUUID(), ext2, inspId]
        );

        if (csId) {
          await pool.query(
            `INSERT INTO service_requests (id, customer_id, extinguisher_id, requested_by, assigned_to, status, priority, description)
             VALUES ($1, $2, $3, $4, $5, 'OPEN', 'HIGH', 'Replace pressure gauge on extinguisher')`,
            [randomUUID(), c1, ext2, csId, inspId]
          );

          await pool.query(
            `INSERT INTO service_requests (id, customer_id, extinguisher_id, requested_by, status, priority, description)
             VALUES ($1, $2, $3, $4, 'IN_PROGRESS', 'MEDIUM', 'Annual maintenance service')`,
            [randomUUID(), c1, ext2, csId]
          );
        }

        const extRows2 = await pool.query('SELECT id, extinguisher_code FROM fire_extinguishers LIMIT 3');
        for (const ext of extRows2.rows) {
          await pool.query(
            `INSERT IGNORE INTO notifications (id, user_id, extinguisher_id, notification_type, title, message, is_read)
             VALUES ($1, NULL, $2, 'EXPIRY_WARNING', $3, $4, 0)`,
            [
              randomUUID(),
              ext.id,
              `Extinguisher ${ext.extinguisher_code} expiring soon`,
              `Fire extinguisher ${ext.extinguisher_code} will expire soon. Schedule inspection or replacement.`,
            ]
          );
        }

        await pool.query(
          `INSERT IGNORE INTO notifications (id, user_id, notification_type, title, message, is_read)
           VALUES ($1, NULL, 'SYSTEM', 'Welcome to FireGuard Pro', 'Your fire extinguisher management system is ready.', 0)`,
          [randomUUID()]
        );
      }
    }

    console.log('Database seeded successfully.');
    console.log('Default credentials (all use Password123!):');
    console.log('  admin@fireguard.com (ADMIN)');
    console.log('  inspector@fireguard.com (INSPECTOR)');
    console.log('  cs@fireguard.com (CUSTOMER_SERVICE_OFFICER)');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
