const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/database');
require('./models');

const authService = require('./services/AuthService');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const lineRoutes = require('./routes/lineRoutes');
const shuttleRoutes = require('./routes/shuttleRoutes');
const routeRoutes = require('./routes/routeRoutes');
const reportRoutes = require('./routes/reportRoutes');
const geocodeRoutes = require('./routes/geocodeRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'servis-rota-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lines', lineRoutes);
app.use('/api/shuttles', shuttleRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/geocode', geocodeRoutes);
app.use(errorHandler);

async function startServer() {
  try {
    await sequelize.authenticate();

    if (process.env.DB_CREATE_POSTGIS_EXTENSION === 'true') {
      await sequelize.query('CREATE EXTENSION IF NOT EXISTS postgis;');
    }

    if (process.env.DB_SYNC === 'true') {
      await sequelize.sync({ alter: true });
    }

    await authService.ensureDefaultAdmin();

    app.listen(PORT, () => {
      console.log(`Servis rota API ${PORT} portunda calisiyor`);
    });
  } catch (error) {
    console.error('Veritabani baglantisi basarisiz:', error.message);
    process.exit(1);
  }
}

startServer();
