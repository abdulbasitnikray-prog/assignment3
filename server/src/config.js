require('dotenv').config();
const env = process.env.NODE_ENV || 'development';
if (!process.env.JWT_SECRET) {
  if (env === 'test') process.env.JWT_SECRET = 'test-only-secret';
  else throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}
module.exports = {
  env,
  port: process.env.PORT || 5000,
  mongoUri: env === 'test' ? (process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/northern_planner_test') : process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES_IN || '2h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  bcryptCost: env === 'test' ? 4 : 12,
};
