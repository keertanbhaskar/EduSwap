const asyncHandler = require("express-async-handler");
const Admin = require("../models/Admin");
const User = require("../models/User");
const LiveSession = require("../models/LiveSession");
const Request = require("../models/Request");
const Certificate = require("../models/Certificate");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id, type: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please provide email and password" });
  }

  // Find admin with password field
  const admin = await Admin.findOne({ email }).select("+password");

  if (!admin) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Check if account is locked
  if (admin.isLocked()) {
    return res.status(423).json({
      message: "Account is temporarily locked due to too many failed login attempts",
    });
  }

  // Check if admin is active
  if (!admin.isActive) {
    return res.status(403).json({ message: "Account is deactivated" });
  }

  // Check password
  const isPasswordValid = await admin.comparePassword(password);

  if (!isPasswordValid) {
    await admin.incLoginAttempts();
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Reset login attempts and update last login
  await admin.resetLoginAttempts();
  admin.lastLogin = new Date();
  await admin.save();

  // Log activity
  await admin.logActivity("login", "admin", admin._id, "Admin logged in");

  const token = generateToken(admin._id);

  res.status(200).json({
    message: "Login successful",
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
    },
    token,
  });
});

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard/stats
// @access  Private (Admin)
exports.getDashboardStats = asyncHandler(async (req, res) => {
  // Total users
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const newUsersThisMonth = await User.countDocuments({
    createdAt: { $gte: new Date(new Date().setDate(1)) },
  });

  // Sessions
  const totalSessions = await LiveSession.countDocuments();
  const ongoingSessions = await LiveSession.countDocuments({ status: "ongoing" });
  const completedSessions = await LiveSession.countDocuments({ status: "completed" });
  const scheduledSessions = await LiveSession.countDocuments({ status: "scheduled" });

  // Requests
  const totalRequests = await Request.countDocuments();
  const pendingRequests = await Request.countDocuments({ status: "pending" });
  const acceptedRequests = await Request.countDocuments({ status: "accepted" });

  // Certificates
  const totalCertificates = await Certificate.countDocuments();
  const certificatesThisMonth = await Certificate.countDocuments({
    createdAt: { $gte: new Date(new Date().setDate(1)) },
  });

  // Recent activity
  const recentSessions = await LiveSession.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("instructor student", "name email");

  const recentUsers = await User.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .select("name email createdAt");

  res.status(200).json({
    users: {
      total: totalUsers,
      active: activeUsers,
      newThisMonth: newUsersThisMonth,
      inactive: totalUsers - activeUsers,
    },
    sessions: {
      total: totalSessions,
      ongoing: ongoingSessions,
      completed: completedSessions,
      scheduled: scheduledSessions,
    },
    requests: {
      total: totalRequests,
      pending: pendingRequests,
      accepted: acceptedRequests,
      rejected: totalRequests - pendingRequests - acceptedRequests,
    },
    certificates: {
      total: totalCertificates,
      thisMonth: certificatesThisMonth,
    },
    recentActivity: {
      sessions: recentSessions,
      users: recentUsers,
    },
  });
});

// @desc    Get all users with pagination and filters
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { search, role, status } = req.query;

  let query = {};

  // Search by name or email
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // Filter by role
  if (role) {
    query.activeRole = role;
  }

  // Filter by status
  if (status === "active") {
    query.isActive = true;
  } else if (status === "inactive") {
    query.isActive = false;
  }

  const users = await User.find(query)
    .select("-password")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await User.countDocuments(query);

  res.status(200).json({
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get user details
// @route   GET /api/admin/users/:userId
// @access  Private (Admin)
exports.getUserDetails = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Get user's sessions
  const sessions = await LiveSession.find({
    $or: [{ instructor: userId }, { student: userId }],
  })
    .populate("instructor student", "name email")
    .sort({ createdAt: -1 })
    .limit(10);

  // Get user's requests
  const requests = await Request.find({
    $or: [{ sender: userId }, { receiver: userId }],
  })
    .populate("sender receiver", "name email")
    .sort({ createdAt: -1 })
    .limit(10);

  // Get user's certificates
  const certificates = await Certificate.find({
    $or: [{ student: userId }, { mentor: userId }],
  })
    .sort({ createdAt: -1 })
    .limit(10);

  res.status(200).json({
    user,
    activity: {
      sessions,
      requests,
      certificates,
    },
  });
});

// @desc    Update user status (activate/deactivate)
// @route   PUT /api/admin/users/:userId/status
// @access  Private (Admin)
exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { isActive, action } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // Support both old { isActive } API and new { action: 'ban'|'unban'|'activate'|'deactivate' }
  if (action === "ban")        { user.isBanned = true;  user.isActive = false; }
  else if (action === "unban") { user.isBanned = false; user.isActive = true;  }
  else if (typeof isActive === "boolean") { user.isActive = isActive; }

  await user.save();

  const label = action || (isActive ? "activated" : "deactivated");
  await req.admin.logActivity(
    `${label}_user`, "user", userId,
    `${label} user: ${user.email}`
  );

  res.status(200).json({ message: `User ${label} successfully`, user });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:userId
// @access  Private (Admin - Super Admin only)
exports.deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await user.deleteOne();

  // Log activity
  await req.admin.logActivity(
    "delete_user",
    "user",
    userId,
    `Deleted user: ${user.email}`
  );

  res.status(200).json({
    message: "User deleted successfully",
  });
});

// @desc    Get all sessions with filters
// @route   GET /api/admin/sessions
// @access  Private (Admin)
exports.getSessions = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { status, search } = req.query;

  let query = {};

  if (status) {
    query.status = status;
  }

  const sessions = await LiveSession.find(query)
    .populate("instructor student", "name email")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await LiveSession.countDocuments(query);

  res.status(200).json({
    sessions,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Cancel session (admin override)
// @route   POST /api/admin/sessions/:sessionId/cancel
// @access  Private (Admin)
exports.cancelSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { reason } = req.body;

  const session = await LiveSession.findById(sessionId);

  if (!session) {
    return res.status(404).json({ message: "Session not found" });
  }

  if (session.status === "completed" || session.status === "cancelled") {
    return res.status(400).json({
      message: "Cannot cancel a completed or already cancelled session",
    });
  }

  session.status = "cancelled";
  session.cancelledBy = "admin";
  session.cancellationReason = reason || "Cancelled by admin";
  await session.save();

  // Log activity
  await req.admin.logActivity(
    "cancel_session",
    "session",
    sessionId,
    `Cancelled session: ${session.title}`
  );

  res.status(200).json({
    message: "Session cancelled successfully",
    session,
  });
});

// @desc    Get all requests
// @route   GET /api/admin/requests
// @access  Private (Admin)
exports.getRequests = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const { status } = req.query;

  let query = {};

  if (status) {
    query.status = status;
  }

  const requests = await Request.find(query)
    .populate("sender receiver", "name email")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Request.countDocuments(query);

  res.status(200).json({
    requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get all certificates
// @route   GET /api/admin/certificates
// @access  Private (Admin)
exports.getCertificates = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const certificates = await Certificate.find()
    .populate("student mentor", "name email")
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await Certificate.countDocuments();

  res.status(200).json({
    certificates,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Issue certificate (admin)
// @route   POST /api/admin/certificates
// @access  Private (Admin)
exports.issueCertificate = asyncHandler(async (req, res) => {
  const { studentId, mentorId, skill, certificateType } = req.body;

  const certificate = new Certificate({
    student: studentId,
    mentor: mentorId,
    skill,
    certificateType: certificateType || "completion",
    issuedBy: "admin",
    verificationCode: `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
  });

  await certificate.save();
  await certificate.populate("student mentor", "name email");

  // Log activity
  await req.admin.logActivity(
    "issue_certificate",
    "certificate",
    certificate._id,
    `Issued certificate for ${skill} to ${certificate.student.name}`
  );

  res.status(201).json({
    message: "Certificate issued successfully",
    certificate,
  });
});

// @desc    Get admin activity log
// @route   GET /api/admin/activity
// @access  Private (Admin)
exports.getActivityLog = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id);

  res.status(200).json({
    activities: admin.activityLog.slice(-100).reverse(), // Last 100 activities
  });
});

// @desc    Create new admin (super admin only)
// @route   POST /api/admin/create
// @access  Private (Super Admin)
exports.createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role, permissions } = req.body;

  // Check if admin already exists
  const existingAdmin = await Admin.findOne({ email });
  if (existingAdmin) {
    return res.status(400).json({ message: "Admin with this email already exists" });
  }

  const admin = new Admin({
    name,
    email,
    password,
    role: role || "admin",
    permissions: permissions || {},
  });

  await admin.save();

  // Log activity
  await req.admin.logActivity(
    "create_admin",
    "admin",
    admin._id,
    `Created new admin: ${admin.email}`
  );

  res.status(201).json({
    message: "Admin created successfully",
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

module.exports = exports;

// @desc    Revoke a certificate
// @route   POST /api/admin/certificates/:certificateId/revoke
exports.revokeCertificate = asyncHandler(async (req, res) => {
  const certificate = await Certificate.findById(req.params.certificateId);
  if (!certificate) {
    return res.status(404).json({ message: "Certificate not found" });
  }
  await certificate.revoke(req.admin._id, req.body.reason || "Revoked by admin");
  res.json({ message: "Certificate revoked" });
});
