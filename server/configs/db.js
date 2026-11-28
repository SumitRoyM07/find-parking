import mongoose from "mongoose";

let isConnected = false;

const connectDB = async () => {
    if (isConnected) return;
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/find-parking`);
        isConnected = true;
        console.log("Database Connected");
    } catch (error) {
        console.log("DB connection failed:", error.message);
    }
};

export default connectDB;