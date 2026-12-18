import 'dotenv/config';
import mongoose from 'mongoose';
import { promoteFirstAdmin } from '../src/services/adminService.js';

try {
  if (!process.env.MONGO_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGO_URI);
  await promoteFirstAdmin(process.argv[2]);
  console.log('Administrator enabled. Sign in again to continue.');
} catch (error) {
  console.error(error.statusCode ? error.message : 'Could not connect or update the account');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
