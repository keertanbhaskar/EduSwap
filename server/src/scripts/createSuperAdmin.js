require("dotenv").config();
const bcrypt = require("bcryptjs");

/**
 * Seeds default users (admin, teacher, student) if they don't exist.
 * Called automatically on server startup — safe to run multiple times.
 */
async function run() {
  try {
    const mongoose = require("mongoose");
    // Wait for mongoose to be ready (called after connectDB resolves)
    if (mongoose.connection.readyState !== 1) {
      console.log("[Seed] Waiting for DB connection...");
      await new Promise((res) => mongoose.connection.once("open", res));
    }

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
      if (!exists) {
        await User.create(u);
        console.log(`[Seed] ✅ Created user: ${u.email}`);
      }
    }
    console.log("[Seed] ✅ Default users ready.");
  } catch (e) {
    console.warn("[Seed] Warning:", e.message);
  }
}

module.exports = { run };

// Allow running directly: node src/scripts/createSuperAdmin.js
if (require.main === module) {
  const mongoose = require("mongoose");
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => run())
    .then(() => process.exit(0))
    .catch((e) => { console.error(e.message); process.exit(1); });
}
