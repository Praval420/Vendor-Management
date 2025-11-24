require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dashboardRoutes = require('./src/routes/dashboard');
const logger = require('./src/logger');
const authRoutes = require('./src/routes/auth');
const vendor=require('./src/routes/vendors')

const app = express();
app.use(express.json());
app.use(cookieParser());

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true, // allows Access-Control-Allow-Credentials header
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));

app.use('/api/v1/vendors', require('./src/routes/vendors'));
app.use('/api/v1/vehicles', require('./src/routes/vehicles'));
app.use('/api/v1/drivers', require('./src/routes/drivers'));
app.use('/api/v1/documents', require('./src/routes/documents'));
app.use('/api/v1/dashboard', require('./src/routes/dashboard'));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/vendors',vendor);

const uri = process.env.MONGO_URI;
if (!uri) throw new Error('MONGO_URI not set');
mongoose.connect(uri)
  .then(() => logger.info('Mongo connected'))
  .catch(err => logger.error('Mongo connection error', err));

const { startExpiryJob } = require('./src/jobs/documentExpiryJob');
startExpiryJob();

const port = process.env.PORT || 4000;
app.listen(port, () => logger.info(`Server listening on ${port}`));
