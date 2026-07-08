import mongoose from 'mongoose';
const driverSchema = new mongoose.Schema({
    name: { type: String, required: true },
    vehicleType: { type: String, default: 'Bike' },
    vehicleNumber: { type: String, default: 'KA 01 RS 2026' },
    rating: { type: Number, default: 4.8 },
    earningsToday: { type: Number, default: 0 },
    tripsToday: { type: Number, default: 0 },
    location: { lat: { type: Number, default: 12.9716 }, lng: { type: Number, default: 77.5946 } },
    status: { type: String, enum: ['idle', 'active', 'dual-mode'], default: 'idle' },
    currentQueue: [{
        type: { type: String, enum: ['food_pickup', 'rider_pickup', 'rider_drop', 'food_drop'] },
        location: { lat: Number, lng: Number, address: String },
            status: { type: String, enum: ['pending', 'completed'], default: 'pending' }
    }]
}, { timestamps: true });
export default mongoose.model('Driver', driverSchema);
