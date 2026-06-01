const cron = require('node-cron');
const fireExtinguisherService = require('../services/fireExtinguisherService');

const startCronJobs = () => {
  cron.schedule('0 0 * * *', async () => {
    try {
      const count = await fireExtinguisherService.updateStatusesAndNotify();
      console.log(`[Cron] Updated ${count} extinguisher statuses and created notifications`);
    } catch (error) {
      console.error('[Cron] Status update failed:', error.message);
    }
  });

  fireExtinguisherService.updateStatusesAndNotify().catch((err) => {
    console.error('[Startup] Initial status update failed:', err.message);
  });
};

module.exports = { startCronJobs };
