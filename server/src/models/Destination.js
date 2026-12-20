const { Schema, model } = require('mongoose');
const destinationSchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  region: { type: String, required: true, enum: ['Gilgit-Baltistan', 'Khyber Pakhtunkhwa'] },
  driveHours: { type: Number, required: true, min: 1, max: 40 },
  minDays: { type: Number, required: true, min: 1, max: 14 },
  costPerDay: { type: Number, required: true, min: 1000, max: 100000 },
  months: { type: [Number], required: true, validate: v => v.length > 0 && v.every(m => m >= 1 && m <= 12) },
  altitude: { type: Number, required: true, min: 0, max: 9000 },
  note: { type: String, required: true, maxlength: 200 },
  image: { type: String, default: '' },
});
module.exports = model('Destination', destinationSchema);
