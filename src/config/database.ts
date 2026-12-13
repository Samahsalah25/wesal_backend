
import mongoose from "mongoose";

let cachedConnection: Promise<typeof mongoose> | null = null;

const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!cachedConnection) {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error(
        "MONGO_URI is missing in environment variables"
      );
    }

    console.log("Connecting to MongoDB...");

    cachedConnection = mongoose
      .connect(mongoURI, {
        dbName: "wesal",
        serverSelectionTimeoutMS: 15000,
      })
      .then((connection) => {
        console.log("MongoDB connected successfully!");
        return connection;
      })
      .catch((error) => {
        cachedConnection = null;
        throw error;
      });
  }

  await cachedConnection;
};

export default connectDB;
