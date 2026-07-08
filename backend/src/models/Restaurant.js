import mongoose from 'mongoose';
const restaurantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    cuisine: { type: String, default: 'Multi-cuisine' },
    location: { lat: Number, lng: Number, address: String },
    rating: { type: Number, default: 4.5 },
    prepTimeMinutes: { type: Number, default: 15 },
    priceForTwo: { type: Number, default: 350 },
    image: { type: String, default: '' },
    isOpen: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Restaurant', restaurantSchema);
