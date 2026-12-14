import mongoose from 'mongoose';

/**
 * Connects to MongoDB when MONGO_URI is configured.
 * If MONGO_URI is omitted, the server stays in in-memory mode.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI?.trim();
  if (!mongoUri) {
    console.warn('MONGO_URI not set — running with in-memory data store.');
    return false;
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return true;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

