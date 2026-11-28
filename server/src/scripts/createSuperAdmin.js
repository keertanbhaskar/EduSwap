const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

const createSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Check if super admin already exists
    const existingSuperAdmin = await Admin.findOne({ role: "super_admin" });
    
    if (existingSuperAdmin) {
      console.log("⚠️  Super admin already exists:");
      console.log(`   Email: ${existingSuperAdmin.email}`);
      console.log(`   Name: ${existingSuperAdmin.name}`);
      console.log("\nTo create a new super admin, first delete the existing one.");
      process.exit(0);
    }

    // Create super admin
    const superAdmin = new Admin({
      name: "Super Admin",
      email: "admin@eduswap.com",
      password: "admin123456", // Change this in production!
      role: "super_admin",
      permissions: {
        users: {
          view: true,
          create: true,
          edit: true,
          delete: true,
          ban: true,
        },
        sessions: {
          view: true,
          manage: true,
          cancel: true,
        },
        requests: {
          view: true,
          moderate: true,
        },
        certificates: {
          view: true,
          issue: true,
          revoke: true,
        },
        content: {
          moderate: true,
          delete: true,
        },
        reports: {
          view: true,
          resolve: true,
        },
        settings: {
          view: true,
          edit: true,
        },
      },
      isActive: true,
    });

    await superAdmin.save();

    console.log("\n✅ Super Admin created successfully!");
    console.log("\n📧 Login Credentials:");
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Password: admin123456`);
    console.log(`   Role: ${superAdmin.role}`);
    console.log("\n⚠️  IMPORTANT: Change the password immediately after first login!");
    console.log("\n🔗 Login at: http://localhost:5000/api/admin/login");
    console.log("   or use the admin dashboard in your client app");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating super admin:", error.message);
    process.exit(1);
  }
};

createSuperAdmin();
