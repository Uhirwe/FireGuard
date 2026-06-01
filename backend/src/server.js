require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { globalErrorHandler } = require('./middleware/errorHandler');
const { startCronJobs } = require('./jobs/statusUpdateJob');

const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const fireExtinguisherRoutes = require('./routes/fireExtinguisherRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const serviceRequestRoutes = require('./routes/serviceRequestRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { dashboardRouter, reportRouter } = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/extinguishers', fireExtinguisherRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/service-requests', serviceRequestRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reports', reportRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(globalErrorHandler);

startCronJobs();

app.listen(PORT, () => {
  console.log(`Fire Extinguisher API running on http://localhost:${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
});

module.exports = app;
