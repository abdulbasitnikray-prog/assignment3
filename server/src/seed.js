// Usage: npm run seed   (safe to run repeatedly)
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./config');
const Destination = require('./models/Destination');
const User = require('./models/User');

const DESTINATIONS = [
  { name: 'Naran & Kaghan Valley', region: 'Khyber Pakhtunkhwa', driveHours: 7, minDays: 2, costPerDay: 9000, months: [6,7,8,9], altitude: 2400, image: 'Naran & Kaghan Valley.jpg', note: 'Lake Saif-ul-Malook and alpine meadows.' },
  { name: 'Swat & Malam Jabba', region: 'Khyber Pakhtunkhwa', driveHours: 6, minDays: 2, costPerDay: 8000, months: [3,4,5,6,7,8,9,10,11], altitude: 1000, image: 'Swat & Malam Jabba.jpg', note: 'Green valley, rivers and ski slopes.' },
  { name: 'Chitral & Kalash Valleys', region: 'Khyber Pakhtunkhwa', driveHours: 10, minDays: 3, costPerDay: 9500, months: [4,5,6,7,8,9,10], altitude: 1500, image: 'Chitral & Kalash Valleys.jpg', note: 'Unique Kalash culture and Tirich Mir views.' },
  { name: 'Hunza Valley', region: 'Gilgit-Baltistan', driveHours: 15, minDays: 3, costPerDay: 12000, months: [4,5,6,7,8,9,10], altitude: 2500, image: 'Hunza Valley.jpg', note: 'Baltit Fort, Attabad Lake, orchards.' },
  { name: 'Skardu', region: 'Gilgit-Baltistan', driveHours: 16, minDays: 3, costPerDay: 13000, months: [4,5,6,7,8,9,10], altitude: 2230, image: 'Skadru.jpg', note: 'Shangrila, Upper Kachura and cold desert.' },
  { name: 'Fairy Meadows', region: 'Gilgit-Baltistan', driveHours: 12, minDays: 2, costPerDay: 10000, months: [5,6,7,8,9], altitude: 3300, image: 'Fairy Meadows.jpg', note: 'Nanga Parbat base camp trek (hike required).' },
  { name: 'Deosai National Park', region: 'Gilgit-Baltistan', driveHours: 18, minDays: 2, costPerDay: 11000, months: [6,7,8,9], altitude: 4114, image: 'Deosai National Park.jpg', note: 'High plateau with wildflowers and wildlife.' },
  { name: 'Khunjerab Pass', region: 'Gilgit-Baltistan', driveHours: 19, minDays: 3, costPerDay: 14000, months: [5,6,7,8,9,10], altitude: 4693, image: 'Kunjerab Pass.jpg', note: 'Border pass with Karakoram views.' },
];

async function seedDestinations() {
  for (const d of DESTINATIONS) await Destination.updateOne({ name: d.name }, { $setOnInsert: d }, { upsert: true });
}
async function seedUsers() {
  const demo = [
    { name: 'Demo Admin', email: 'admin@example.com', role: 'admin', pw: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe-Admin-1' },
    { name: 'Demo Traveller', email: 'traveller@example.com', role: 'traveller', pw: process.env.SEED_USER_PASSWORD || 'ChangeMe-User-1' },
  ];
  for (const u of demo)
    if (!(await User.exists({ email: u.email }))) await User.create({ name: u.name, email: u.email, role: u.role, passwordHash: await bcrypt.hash(u.pw, config.bcryptCost) });
}
module.exports = { seedDestinations, seedUsers, DESTINATIONS };

if (require.main === module) {
  mongoose.connect(config.mongoUri).then(async () => {
    await seedDestinations(); await seedUsers();
    console.log('Seeded 8 destinations and 2 demo users (admin@example.com, traveller@example.com).');
    await mongoose.disconnect();
  }).catch(e => { console.error(e.message); process.exit(1); });
}
