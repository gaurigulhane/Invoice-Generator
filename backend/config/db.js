const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('Missing MONGO_URI environment variable');
  }

  const options = {
    dbName: process.env.MONGO_DB_NAME || 'invoice-generator',
  };

  try {
    await mongoose.connect(process.env.MONGO_URI, options);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

