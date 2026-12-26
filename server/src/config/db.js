
import mongoose from 'mongoose';

// Establishes a connection to MongoDB using the configured connection URI.
export async function connectDB() {
  // Reads and trims the MongoDB connection string from environment variables.
  const mongoUri = process.env.MONGO_URI?.trim();

  // Continues without MongoDB when no connection URI is configured.
  if (!mongoUri) {
    console.warn('MONGO_URI not set — running with in-memory data store.');
    return false;
  }

  // Connects to the MongoDB database and logs the connected host.
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return true;
}

// Checks whether Mongoose currently has an active database connection.
export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
