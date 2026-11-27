import dns from "node:dns";
import mongoose from "mongoose";
import dotenv from "dotenv";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

export const connectDB = async () => {
  try {
    const URL = process.env.MONGODB_URI;
    if (!URL) {
      throw new Error("MONGODB_URI .env faylında tapılmadı!");
    }
    await mongoose.connect(URL);
    console.log("✅ MongoDB-yə uğurla qoşuldu davay get sellen");
  } catch (error) {
    console.error("❌ MongoDB qoşulma xətası:", error);
    process.exit(1);
  }
};