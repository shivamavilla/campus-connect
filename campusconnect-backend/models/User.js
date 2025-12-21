// campusconnect-backend/models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Admin schema (for backwards compatibility, uses same User model but with role='admin')
const Admin = mongoose.model('Admin', userSchema);

export { User, Admin };
export default User;
