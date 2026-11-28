# EduSwap Admin System Documentation

## Overview
Comprehensive admin panel for managing the EduSwap platform with role-based access control, activity logging, and glassmorphism design.

---

## Features

### 🔐 Authentication & Security
- Secure JWT-based authentication
- Account lockout after 5 failed login attempts (2-hour lock)
- Password hashing with bcrypt
- Activity logging for all admin actions
- Role-based permissions (Admin & Super Admin)

### 📊 Dashboard
- Real-time statistics overview
- User metrics (total, active, new this month)
- Session tracking (ongoing, completed, scheduled)
- Request monitoring (pending, accepted, rejected)
- Certificate statistics
- Recent activity feeds

### 👥 User Management
- View all users with pagination
- Search by name or email
- Filter by role and status
- View detailed user profiles
- Activate/deactivate accounts
- Delete users (super admin only)
- View user activity (sessions, requests, certificates)

### 🎥 Session Management
- View all live sessions
- Filter by status (scheduled, ongoing, completed)
- Cancel sessions with admin override
- View session participants and feedback

### 📨 Request Management
- View all skill exchange requests
- Filter by status
- Monitor pending requests
- Track acceptance/rejection rates

### 🎓 Certificate Management
- View all issued certificates
- Issue new certificates manually
- Search and filter certificates
- Revoke certificates (super admin)

### 🔑 Permission System
Granular permissions for different admin roles:

**Categories:**
- **Users**: view, create, edit, delete, ban
- **Sessions**: view, manage, cancel
- **Requests**: view, moderate
- **Certificates**: view, issue, revoke
- **Content**: moderate, delete
- **Reports**: view, resolve
- **Settings**: view, edit

---

## Setup Instructions

### 1. Create Super Admin

Run the script to create the first super admin:

```bash
cd server/src/scripts
node createSuperAdmin.js
```

**Default Credentials:**
- Email: `admin@eduswap.com`
- Password: `admin123456`

**⚠️ IMPORTANT:** Change the password immediately after first login!

### 2. Environment Variables

Ensure these are in your `server/.env`:

```bash
JWT_SECRET=your_jwt_secret_here
MONGO_URI=your_mongodb_connection_string
```

### 3. Start the Server

```bash
cd server
npm run dev
```

The admin API will be available at: `http://localhost:5000/api/admin`

---

## API Endpoints

### Authentication
```http
POST /api/admin/login
Body: { email, password }
Response: { admin, token }
```

### Dashboard
```http
GET /api/admin/dashboard/stats
Headers: { Authorization: Bearer <token> }
Response: { users, sessions, requests, certificates, recentActivity }
```

### User Management
```http
# Get all users
GET /api/admin/users?page=1&limit=20&search=&role=&status=
Headers: { Authorization: Bearer <token> }

# Get user details
GET /api/admin/users/:userId
Headers: { Authorization: Bearer <token> }

# Update user status
PUT /api/admin/users/:userId/status
Headers: { Authorization: Bearer <token> }
Body: { isActive: true/false }

# Delete user (super admin only)
DELETE /api/admin/users/:userId
Headers: { Authorization: Bearer <token> }
```

### Session Management
```http
# Get all sessions
GET /api/admin/sessions?page=1&limit=20&status=
Headers: { Authorization: Bearer <token> }

# Cancel session
POST /api/admin/sessions/:sessionId/cancel
Headers: { Authorization: Bearer <token> }
Body: { reason: "Admin cancellation reason" }
```

### Request Management
```http
# Get all requests
GET /api/admin/requests?page=1&limit=20&status=
Headers: { Authorization: Bearer <token> }
```

### Certificate Management
```http
# Get all certificates
GET /api/admin/certificates?page=1&limit=20
Headers: { Authorization: Bearer <token> }

# Issue certificate
POST /api/admin/certificates
Headers: { Authorization: Bearer <token> }
Body: { studentId, mentorId, skill, certificateType }
```

### Admin Management
```http
# Create new admin (super admin only)
POST /api/admin/create
Headers: { Authorization: Bearer <token> }
Body: { name, email, password, role, permissions }

# Get activity log
GET /api/admin/activity
Headers: { Authorization: Bearer <token> }
```

---

## Frontend Routes

Add these routes to your client app:

```typescript
// src/App.tsx
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

// Add to routes
<Route path="/admin/login" element={<AdminLogin />} />
<Route path="/admin/dashboard" element={<AdminDashboard />} />
```

### Admin Login Page
- Path: `/admin/login`
- Glassmorphism design
- Email and password fields
- Error handling
- Redirects to dashboard on success

### Admin Dashboard
- Path: `/admin/dashboard`
- Real-time statistics
- Recent activity
- Quick action cards
- Protected route (requires admin token)

---

## Database Models

### Admin Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: "admin" | "super_admin",
  permissions: {
    users: { view, create, edit, delete, ban },
    sessions: { view, manage, cancel },
    requests: { view, moderate },
    certificates: { view, issue, revoke },
    content: { moderate, delete },
    reports: { view, resolve },
    settings: { view, edit }
  },
  isActive: Boolean,
  lastLogin: Date,
  loginAttempts: Number,
  lockUntil: Date,
  activityLog: [
    {
      action: String,
      target: String,
      targetId: ObjectId,
      details: String,
      timestamp: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## Security Best Practices

### 1. Password Security
- Minimum 6 characters (increase in production)
- Hashed with bcrypt (salt rounds: 10)
- Never stored in plain text
- Not returned in API responses

### 2. Account Lockout
- 5 failed login attempts → 2-hour lock
- Automatic unlock after lock period
- Counter resets on successful login

### 3. Token Management
- JWT tokens with 30-day expiration
- Tokens include admin type identifier
- Stored in localStorage (client-side)
- Validated on every protected route

### 4. Activity Logging
- All admin actions are logged
- Includes action type, target, and timestamp
- Last 1000 activities kept per admin
- Useful for auditing and compliance

### 5. Permission Checks
- Middleware validates permissions on every request
- Super admin bypasses all permission checks
- Regular admins checked against specific permissions
- 403 Forbidden returned if permission denied

---

## Role Comparison

### Admin
- View-only access by default
- Can be granted specific permissions
- Cannot delete users
- Cannot create other admins
- Cannot modify settings

### Super Admin
- All permissions enabled
- Can create/delete other admins
- Can delete users
- Can modify system settings
- Full access to all features

---

## Creating Additional Admins

### Method 1: Via API (Super Admin Required)

```bash
curl -X POST http://localhost:5000/api/admin/create \
  -H "Authorization: Bearer <super_admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Admin",
    "email": "newadmin@eduswap.com",
    "password": "securepassword123",
    "role": "admin",
    "permissions": {
      "users": { "view": true, "edit": true },
      "sessions": { "view": true }
    }
  }'
```

### Method 2: MongoDB Direct Insert

```javascript
use eduswap;
db.admins.insertOne({
  name: "New Admin",
  email: "newadmin@eduswap.com",
  password: "$2a$10$<bcrypt_hash>", // Use bcrypt to hash password
  role: "admin",
  permissions: {
    users: { view: true },
    sessions: { view: true }
  },
  isActive: true,
  loginAttempts: 0,
  activityLog: [],
  createdAt: new Date(),
  updatedAt: new Date()
});
```

---

## Frontend Components

### Admin Login Page
- Located at: `client/src/pages/AdminLogin.tsx`
- Features:
  - Glassmorphism card design
  - Email/password form
  - Show/hide password toggle
  - Loading states
  - Error handling
  - Automatic redirect to dashboard

### Admin Dashboard
- Located at: `client/src/pages/AdminDashboard.tsx`
- Features:
  - Real-time stats grid
  - Recent activity feeds
  - Quick action cards
  - Responsive design
  - Logout functionality
  - Protected route logic

---

## Troubleshooting

### Issue: Cannot create super admin
**Solution:** Delete existing super admin from MongoDB first:
```javascript
db.admins.deleteOne({ role: "super_admin" });
```

### Issue: Login fails with 401
**Check:**
1. Email and password are correct
2. Admin account is active (`isActive: true`)
3. Account is not locked (`lockUntil` is null or expired)
4. JWT_SECRET is set in `.env`

### Issue: Permission denied errors
**Check:**
1. Token is valid and not expired
2. Admin has required permission for the action
3. Admin account is active

### Issue: Admin locked out
**Solution:** Reset login attempts in MongoDB:
```javascript
db.admins.updateOne(
  { email: "admin@eduswap.com" },
  { 
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  }
);
```

---

## Future Enhancements

### Planned Features
- [ ] Admin dashboard with charts and graphs
- [ ] Export data to CSV/Excel
- [ ] Email notifications for admin actions
- [ ] Two-factor authentication for admins
- [ ] Audit trail viewer with filters
- [ ] Bulk user operations
- [ ] Advanced analytics and reporting
- [ ] Content moderation tools
- [ ] System health monitoring
- [ ] Backup and restore functionality

---

## Video Call Session Management ✅

The LiveKit video session management is fully implemented and working:

### Features
- Schedule live sessions between instructors and students
- Real-time video/audio communication
- Session status tracking (scheduled, ongoing, completed, cancelled)
- Participant tracking with join/leave timestamps
- Session duration calculation
- Feedback and rating system
- Token-based room access
- Admin override for session cancellation

### LiveKit Setup
See `LIVEKIT_SETUP.md` for detailed configuration instructions.

**Environment Variables Required:**
```bash
LIVEKIT_URL=https://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
```

### Session Workflow
1. Instructor schedules session via API
2. System generates unique room name
3. Participants request access tokens
4. LiveKit handles video/audio streaming
5. Instructor ends session
6. Participants provide feedback
7. Admin can view/cancel any session

**Status:** ✅ Fully functional and ready for use!

---

## Support

For issues or questions:
1. Check this documentation
2. Review the code comments
3. Check server logs for errors
4. Verify environment variables
5. Test with the default super admin first

---

Made with ❤️ for EduSwap Admin System
