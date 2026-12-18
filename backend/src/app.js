import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { errorResponse } from './utils/apiResponse.js';

const app = express();
app.disable('x-powered-by');
const client = process.env.CLIENT_URL || 'http://localhost:5173';
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const origin = req.get('origin');
  if (origin && origin !== client && origin !== req.protocol + '://' + req.get('host')) {
    return errorResponse(res, 403, 'Origin not allowed');
  }
  next();
});
app.use(cors({ origin: client, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: true, limit: '32kb' }));
app.use(cookieParser());

app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use((req, res) => errorResponse(res, 404, 'Route not found'));
app.use(errorHandler);

export default app;
