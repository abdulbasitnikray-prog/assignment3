const { Schema, model } = require('mongoose');
const tripSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  traveller: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, trim: true, maxlength: 100 },
  startDate: { type: Date, required: true },
  days: { type: Number, required: true, min: 2, max: 14 },
  people: { type: Number, required: true, min: 1, max: 12 },
  budget: { type: Number, required: true, min: 10000, max: 10000000 },
  stops: { type: [{ type: Schema.Types.ObjectId, ref: 'Destination' }], validate: v => v.length >= 1 && v.length <= 8 },
}, { timestamps: true });
module.exports = model('Trip', tripSchema);
