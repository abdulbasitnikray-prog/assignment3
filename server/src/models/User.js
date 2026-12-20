const { Schema, model } = require('mongoose');
const userSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 100 },
  passwordHash: { type: String, required: true, select: false },   // never returned by default
  role: { type: String, enum: ['traveller', 'admin'], default: 'traveller' },
}, { timestamps: true });
module.exports = model('User', userSchema);
