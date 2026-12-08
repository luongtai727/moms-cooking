const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database
const db = initializeDatabase();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files - uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', require('./routes/auth')(db));
app.use('/api/categories', require('./routes/categories')(db));
app.use('/api/menu-items', require('./routes/menuItems')(db));
app.use('/api/upload', require('./routes/upload')(db));

// Serve client build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║   🦐 Yamy Seafood & Grill API Server     ║
  ║   Running on http://localhost:${PORT}       ║
  ╚══════════════════════════════════════════╝
  `);
});
