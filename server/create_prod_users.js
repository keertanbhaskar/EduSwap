/**
 * Run this script to create test users in the PRODUCTION database.
 * Usage: node create_prod_users.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

require("dotenv").config();
const MONGO_URI = process.env.MONGO_URI;

async function run() {
  console.log("🚀 Connecting to production MongoDB...");
  await mongoose.connect(MONGO_URI);
  console.log("✅ Connected!");

  const User = require("./src/models/User");

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const users = [
    {
      name: "Test Teacher",
      email: "teacher@test.com",
      password: hash("test123"),
      roles: ["mentor", "learner"],
      isVerified: true,
      skillsOffered: [],
      skillsWanted: [],
    },
    {
      name: "Test Student",
      email: "student@test.com",
      password: hash("test123"),
      roles: ["learner", "mentor"],
      isVerified: true,
      skillsOffered: [],
      skillsWanted: [],
    },
    {
      name: "Super Admin",
      email: "admin@eduswap.com",
      password: hash("admin123456"),
      roles: ["admin", "superadmin"],
      isVerified: true,
      skillsOffered: [],
      skillsWanted: [],
    },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`⏭️  ${u.email} already exists`);
    } else {
      await User.create(u);
      console.log(`✅ Created: ${u.email}`);
    }
  }

  console.log("\n🎉 Done! Login credentials:");
  console.log("   Teacher : teacher@test.com  / test123");
  console.log("   Student : student@test.com  / test123");
  console.log("   Admin   : admin@eduswap.com / admin123456");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((e) => {
  console.error("❌ Error:", e.message);
  process.exit(1);
});
