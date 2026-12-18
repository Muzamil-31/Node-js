import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { once } from 'node:events';
import connectDB from './src/config/db.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });

async function start() {
  const { JWT_SECRET, MONGO_URI, PORT = 5000 } = process.env;
  if (!MONGO_URI || !JWT_SECRET || JWT_SECRET.length < 32 || /^your[_-]/i.test(JWT_SECRET)) {
    console.error('Configure MONGO_URI and a private JWT_SECRET of at least 32 characters');
    process.exitCode = 1;
    return;
  }

  const { default: app } = await import('./src/app.js');
  await connectDB(MONGO_URI);
  const server = app.listen(Number(PORT));
  await once(server, 'listening');
  console.log('Listening on port', server.address().port);
}

start().catch(async error => {
  console.error('Startup failed', error.code || error.name);
  await mongoose.disconnect();
  process.exitCode = 1;
});
