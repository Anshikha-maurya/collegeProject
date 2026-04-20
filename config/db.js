import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);

    // Dev fallback so the app can still boot if local Mongo isn't running.
    if (process.env.NODE_ENV !== "production") {
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB memory server connected: ${conn.connection.host}`);
      return conn;
    }

    process.exit(1);
  }
};

export default connectDB;
