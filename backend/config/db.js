const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Attempt to connect with a 5-second timeout
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log("MongoDB Connected Successfully");
    global.dbFallback = false;
  } catch (err) {
    console.log("WARNING: Could not connect to MongoDB Atlas (" + err.message + ")");
    console.log("Falling back to local JSON database storage in backend/data/ directory.");
    global.dbFallback = true;
  }
};

module.exports = connectDB;