const mongoose = require("mongoose");

/**
 * Connects to MongoDB using Mongoose.
 * Falls back to an in-memory MongoDB instance for local development when no
 * external database is available.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/eduswap", {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    if (process.env.NODE_ENV === "production") {
      console.error(`[DB] Connection error: ${err.message}`);
      process.exit(1);
    }

    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`[DB] In-memory MongoDB connected: ${conn.connection.host}`);
    } catch (memoryErr) {
      console.error(`[DB] Connection error: ${err.message}`);
      console.error(`[DB] In-memory fallback failed: ${memoryErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
