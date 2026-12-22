import express from 'express';
import { configureHttp } from './config/http.js';
import { apiLimit } from './middleware/rateLimit.js';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { errorResponse } from './utils/apiResponse.js';

export function createApp(env) {
  const app = express();
  app.disable('x-powered-by');
  configureHttp(app, env);
  app.use('/api', apiLimit);
  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: true, limit: '32kb' }));
  app.use(cookieParser());
  
  app.get('/health', (req, res) => res.json({ status: 'OK', timestamp: new Date().toISOString() }));
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/students', studentRoutes);
  app.use((req, res) => errorResponse(res, 404, 'Route not found'));
  app.use(errorHandler);
  return app;
}

export default createApp(process.env);
