import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'crypto';
import Restaurant from './models/Restaurant.js';
import Driver from './models/Driver.js';
import User from './models/User.js';
import connectDB from './connection.js';

dotenv.config();

const seedDB = async () => {
    const connected = await connectDB();
    if (!connected) {
        console.log('MongoDB is unavailable. Start MongoDB or set MONGODB_URI before running seed.');
        process.exit(1);
    }
    
    await Restaurant.deleteMany({});
    await Driver.deleteMany({});
    await User.deleteMany({});
    
    await User.create({
        name: 'Test User',
        email: 'demo@routesync.app',
        phone: '1234567890',
        passwordHash: crypto.createHash('sha256').update('password123').digest('hex'),
        ecoPoints: 250
    });
    
    await Driver.insertMany([
        { name: 'Rajesh Kumar', vehicleType: 'Bike', vehicleNumber: 'DL 01 RS 2026', status: 'idle', rating: 4.9 },
        { name: 'Neha Singh', vehicleType: 'Scooter', vehicleNumber: 'DL 02 NX 8891', status: 'idle', rating: 4.8 },
        { name: 'Aman Verma', vehicleType: 'Auto', vehicleNumber: 'DL 03 AV 5501', status: 'idle', rating: 4.7 }
    ]);
    
    await Restaurant.insertMany([
        { name: 'Spice Garden', cuisine: 'Indian', location: { lat: 28.6186, lng: 77.2094, address: 'Connaught Place' }, rating: 4.8, prepTimeMinutes: 18, priceForTwo: 420 },
        { name: 'Urban Pizza Co.', cuisine: 'Italian', location: { lat: 28.6215, lng: 77.2131, address: 'Janpath Market' }, rating: 4.6, prepTimeMinutes: 16, priceForTwo: 520 },
        { name: 'Cafe Metro', cuisine: 'Cafe', location: { lat: 28.6154, lng: 77.2187, address: 'Barakhamba Road' }, rating: 4.7, prepTimeMinutes: 12, priceForTwo: 330 },
        { name: 'Green Bowl', cuisine: 'Healthy', location: { lat: 28.6264, lng: 77.2058, address: 'Rajiv Chowk' }, rating: 4.9, prepTimeMinutes: 14, priceForTwo: 390 }
    ]);
    
    console.log('Database seeded successfully');
    process.exit(0);
};

seedDB();
