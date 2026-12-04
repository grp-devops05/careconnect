const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: "+password" },
  role: { type: String, enum: ['admin', 'treasurer', 'secretary', 'other'], required: true },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.set('toJSON', {
  transform: (doc, ret) => { delete ret.password; return ret; },
});

module.exports = mongoose.model('User', userSchema);
