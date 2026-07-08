import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/routesync';
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: Number(process.env.MONGO_TIMEOUT_MS || 700),
        });
        console.log(`MongoDB Connected: ${uri}`);
        return true;
    } catch (error) {
        console.warn(`MongoDB unavailable: ${error.message}`);
        console.warn('Running with persistent JSON demo store. Set MONGODB_URI to use MongoDB.');
        return false;
    }
};
export default connectDB;
