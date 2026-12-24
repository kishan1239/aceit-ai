/**
 * ============================================================
 * AceIt.AI - MongoDB Connection File
 * ============================================================
 * Establishes a connection to MongoDB using Mongoose.
 * Called once when the server starts (in server.js).
 * ============================================================
 */

import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the connection string from .env
 * @returns {Promise<void>}
 */
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        console.log(`📦 Database Name: ${conn.connection.name}`);

    } catch (error) {
        console.error(`❌ MongoDB Connection Failed: ${error.message}`);
        // Exit the process with failure if DB connection fails
        // (no point running the server without a database)
        process.exit(1);
    }
};

export default connectDB;