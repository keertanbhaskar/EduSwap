const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const Admin = require("../models/Admin");

// Protect admin routes
exports.protectAdmin = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if it's an admin token
    if (decoded.type !== "admin") {
      return res.status(401).json({ message: "Not authorized, admin access required" });
    }

    // Get admin from token
    const admin = await Admin.findById(decoded.id).select("-password");

    if (!admin) {
      return res.status(401).json({ message: "Admin not found" });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({ message: "Admin account is deactivated" });
    }

    // Attach admin to request
    req.admin = admin;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
});

// Check if super admin
exports.requireSuperAdmin = asyncHandler(async (req, res, next) => {
  if (req.admin.role !== "super_admin") {
    return res.status(403).json({
      message: "Access denied. Super admin privileges required",
    });
  }
  next();
});

// Check specific permission
exports.requirePermission = (category, action) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.admin.hasPermission(category, action)) {
      return res.status(403).json({
        message: `Access denied. Required permission: ${category}.${action}`,
      });
    }
    next();
  });
};

// Combined middleware: protect and check permission
exports.adminAccess = (category, action) => {
  return [
    exports.protectAdmin,
    exports.requirePermission(category, action),
  ];
};

module.exports = exports;
