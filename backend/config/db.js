const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/straycare', {
      serverSelectionTimeoutMS: 5000 // Time out after 5s
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    console.log('--- WARNING ---');
    console.log('MongoDB is not running or connection failed.');
    console.log('StrayCare will attempt to run with in-memory database mocks for development.');
    console.log('----------------');
    // Enable a mock flag in process.env so controllers know to use in-memory arrays if mongoose is not connected
    process.env.MOCK_DB_ACTIVE = 'true';
  }
};

module.exports = connectDB;
