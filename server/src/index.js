const mongoose = require('mongoose');
const config = require('./config');
const app = require('./app');

if (!config.mongoUri) throw new Error('MONGODB_URI is missing. Copy .env.example to .env.');
mongoose.connect(config.mongoUri)
  .then(() => app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`)))
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
