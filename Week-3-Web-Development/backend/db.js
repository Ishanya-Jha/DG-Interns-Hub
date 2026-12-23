const mongoose = require('mongoose');

async function connectDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not configured. Add it to your environment variables.');

    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected successfully.');
}

module.exports = { connectDatabase, mongoose };
