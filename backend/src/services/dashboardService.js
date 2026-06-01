const customerRepository = require('../repositories/customerRepository');
const fireExtinguisherRepository = require('../repositories/fireExtinguisherRepository');
const inspectionRepository = require('../repositories/inspectionRepository');
const serviceRequestRepository = require('../repositories/serviceRequestRepository');
const notificationRepository = require('../repositories/notificationRepository');
const { pool } = require('../config/database');

const dashboardService = {
  async getStats(userId) {
    const [
      customerCount,
      extinguisherCount,
      inspectionCount,
      serviceRequestCount,
      statusCounts,
      serviceStatusCounts,
      unreadNotifications,
      recentInspections,
      expiringSoon,
    ] = await Promise.all([
      customerRepository.count(),
      fireExtinguisherRepository.count(),
      inspectionRepository.count(),
      serviceRequestRepository.count(),
      fireExtinguisherRepository.getStatusCounts(),
      serviceRequestRepository.countByStatus(),
      notificationRepository.getUnreadCount(userId),
      inspectionRepository.getRecent(5),
      fireExtinguisherRepository.getExpiringSoon(),
    ]);

    const monthlyInspections = await pool.query(`
      SELECT DATE_FORMAT(inspection_date, '%b') AS month,
             MONTH(inspection_date) AS month_num,
             CAST(COUNT(*) AS SIGNED) AS count
      FROM inspections
      WHERE inspection_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY MONTH(inspection_date), DATE_FORMAT(inspection_date, '%b')
      ORDER BY month_num
    `);

    const monthlyServices = await pool.query(`
      SELECT DATE_FORMAT(created_at, '%b') AS month,
             MONTH(created_at) AS month_num,
             CAST(COUNT(*) AS SIGNED) AS count
      FROM service_requests
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY MONTH(created_at), DATE_FORMAT(created_at, '%b')
      ORDER BY month_num
    `);

    return {
      summary: {
        customers: customerCount,
        extinguishers: extinguisherCount,
        inspections: inspectionCount,
        serviceRequests: serviceRequestCount,
        unreadNotifications,
        expiringSoon: expiringSoon.length,
      },
      extinguisherStatus: statusCounts,
      serviceRequestStatus: serviceStatusCounts,
      recentInspections,
      expiringSoon: expiringSoon.slice(0, 5),
      charts: {
        monthlyInspections: monthlyInspections.rows,
        monthlyServices: monthlyServices.rows,
      },
    };
  },
};

module.exports = dashboardService;
