const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");

dotenv.config();

// Sample accounts ONLY (no real employee data)
const sampleUsers = [
  {
    name: "Priya Sharma",
    email: "admin@leaveflow.local",
    password: "Password@123",
    role: "admin",
    department: "Human Resources",
  },
  {
    name: "Rohan Verma",
    email: "rohan@leaveflow.local",
    password: "Password@123",
    role: "employee",
    department: "Engineering",
  },
  {
    name: "Ananya Iyer",
    email: "ananya@leaveflow.local",
    password: "Password@123",
    role: "employee",
    department: "Design",
  },
];

const seedUsers = async () => {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing in backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for seeding...");

    for (const userData of sampleUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`Skipped (already exists): ${userData.email}`);
        continue;
      }

      await User.create(userData);
      console.log(`Created ${userData.role}: ${userData.email}`);
    }

    console.log("Seeding complete.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedUsers();
