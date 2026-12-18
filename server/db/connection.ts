import mongoose from 'mongoose';

let mongoConnected = false;
let dbMode: 'mongodb' | 'memory' = 'memory';

export async function connectDatabase(): Promise<'mongodb' | 'memory'> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    mongoConnected = false;
    dbMode = 'memory';
    console.log('[DB] MONGODB_URI not set — running in preview Mongo-compatible in-memory mode.');
    return dbMode;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    dbMode = 'mongodb';
    console.log('[DB] Connected to MongoDB successfully.');
    return dbMode;
  } catch (err) {
    mongoConnected = false;
    dbMode = 'memory';
    console.warn('[DB] Failed to connect to MongoDB, falling back to in-memory store:', (err as Error).message);
    return dbMode;
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export function getDatabaseMode(): 'mongodb' | 'memory' {
  return isMongoConnected() ? 'mongodb' : dbMode;
}
