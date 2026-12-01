require("dotenv").config();

/**
 * Seeds default users on first startup.
 * Uses User.create() which triggers the pre-save bcrypt hook — passwords are
 * hashed exactly ONCE. Do NOT pre-hash here with bcrypt.hashSync().
 */
async function run() {
  try {
    const mongoose = require("mongoose");
    if (mongoose.connection.readyState !== 1) {
      await new Promise((res) => mongoose.connection.once("open", res));
    }

    const User = require("../models/User");

    const seeds = [
      {
        name: "Super Admin",
        email: "admin@eduswap.com",
        password: "Admin@123456",        // plain — pre-save hook hashes it
        roles: ["admin"],
        activeRole: "admin",
        isEmailVerified: true,
        isVerified: true,
        skillsOffered: [],
        skillsWanted: [],
      },
      {
        name: "Test Teacher",
        email: "teacher@test.com",
        password: "Test@1234",           // plain — pre-save hook hashes it
        roles: ["mentor", "student"],
        activeRole: "mentor",
        isEmailVerified: true,
        isVerified: true,
        skillsOffered: [{ name: "React.js", level: "advanced" }],
        skillsWanted: [],
      },
      {
        name: "Test Student",
        email: "student@test.com",
        password: "Test@1234",           // plain — pre-save hook hashes it
        roles: ["student", "mentor"],
        activeRole: "student",
        isEmailVerified: true,
        isVerified: true,
        skillsOffered: [],
        skillsWanted: [{ name: "React.js", level: "beginner" }],
      },
    ];

    for (const seed of seeds) {
      const exists = await User.findOne({ email: seed.email });
      if (!exists) {
        await User.create(seed);          // pre-save hook hashes password once
        console.log(`[Seed] ✅ Created: ${seed.email}`);
      } else {
        console.log(`[Seed] ⏭  Already exists: ${seed.email}`);
      }
    }
    console.log("[Seed] ✅ Default users ready.");
  } catch (e) {
    console.warn("[Seed] Warning:", e.message);
  }
}

module.exports = { run };

// Allow direct execution: MONGO_URI=... node src/scripts/createSuperAdmin.js
if (require.main === module) {
  const mongoose = require("mongoose");
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => run())
    .then(() => process.exit(0))
    .catch((e) => { console.error(e.message); process.exit(1); });
}
