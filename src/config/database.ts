
import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async (): Promise<void> => {
  try {
    console.log("Configuring DNS...");

    dns.setServers(["8.8.8.8", "8.8.4.4"]);

    console.log("Checking MongoDB DNS...");

    const records = await dns.promises.resolveSrv(
      "_mongodb._tcp.cluster0.lff2rbx.mongodb.net"
    );

    console.log("MongoDB DNS records found:", records.length);

    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is missing in environment variables");
    }

    console.log("Connecting to MongoDB...");

    await mongoose.connect(mongoURI, {
      dbName: "wesal",
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
