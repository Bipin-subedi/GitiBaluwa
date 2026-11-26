const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const { initSchema } = require('./src/database/schema');
const { seed } = require('./src/database/seed');
const errorHandler = require('./src/middleware/error');

// Simple Route Modules
const authRoutes = require('./src/routes/authRoutes');
const materialRoutes = require('./src/routes/materialRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const vendorRoutes = require('./src/routes/vendorRoutes');

const app = express();

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Documentation & Root
app.get('/', (req, res) => {
  res.json({
    project: 'GitiBaluwa - Construction Materials Marketplace (Student Project)',
    status: 'online',
    endpoints: {
      auth: '/api/auth (login, register, me)',
      materials: '/api/materials (list materials)',
      orders: '/api/orders (place and track site orders)',
      admin: '/api/admin (manage vendors, users, stats)'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vendors', vendorRoutes);

// Error Handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Initialize Database & Start Server
async function start() {
  try {
    initSchema();
    await seed();

    app.listen(PORT, () => {
      console.log(`\n🚀 GitiBaluwa Student Project Backend running on http://localhost:${PORT}`);
      console.log(`📦 Database: SQLite (backend/gitibaluwa.db)`);
      console.log(`💡 Demo Login Accounts:`);
      console.log(`   - Admin:    admin@gitibaluwa.com    / password123`);
      console.log(`   - Vendor:   vendor@gitibaluwa.com   / password123`);
      console.log(`   - Customer: customer@gitibaluwa.com / password123\n`);
    });
  } catch (err) {
    console.error('Server startup error:', err);
    process.exit(1);
  }
}

start();
