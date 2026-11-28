const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");

// Verifies the Bearer access token and attaches req.user
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.isBanned) {
      res.status(401);
      throw new Error("Not authorized, user not found or banned");
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401);
    throw new Error("Not authorized, token invalid or expired");
  }
});

// Role-based access control middleware factory
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.some((r) => req.user.roles.includes(r))) {
    res.status(403);
    throw new Error(`Access denied. Requires one of roles: ${allowedRoles.join(", ")}`);
  }
  next();
};

module.exports = { protect, authorize };
