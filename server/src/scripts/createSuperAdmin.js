require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

async function run() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("❌ MONGO_URI not set");
    process.exit(1);
  }

  console.log("🚀 Connecting to MongoDB...");
  await mongoose.connect(uri);
  console.log("✅ Connected!");

  const User = require("../models/User");
  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const users = [
    {
      name: "Super Admin",
      email: "admin@eduswap.com",
      password: hash("admin123456"),
      roles: ["admin", "superadmin"],
      isVerified: true,
      skillsOffered: [],
      skillsWanted: [],
    },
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

  console.log("🎉 Seed complete!");
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((e) => {
  console.error("❌ Error:", e.message);
  process.exit(1);
});
