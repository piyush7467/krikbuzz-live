const mongoose = require('mongoose');

async function connectDB(uri, options = {}) {
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, options);
  return mongoose.connection;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB };

