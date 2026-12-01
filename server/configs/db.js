import mongoose from "mongoose";

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () => console.log("Database terhubung"));
    await mongoose.connect(`${process.env.MONGODB_URI}/mobilinaja`);
  } catch (error) {
    console.log("Gagal konek database:", error.message);
  }
};

export default connectDB;