import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    ecoPoints: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model('User', userSchema);
