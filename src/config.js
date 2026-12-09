require('dotenv').config();

const required = ['FIREBASE_PROJECT_ID'];
const missing = required.filter((name) => !process.env[name]);
const taxRate = Number(process.env.TAX_RATE || 0);

if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

if (!Number.isFinite(taxRate) || taxRate < 0) {
  throw new Error('TAX_RATE must be a non-negative number');
}

module.exports = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
  taxRate
};
