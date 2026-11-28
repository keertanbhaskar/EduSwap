const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Define schemas
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  roles: [String],
});

const liveSessionSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
  title: String,
  description: String,
  status: { type: String, default: 'scheduled' },
  scheduledStartTime: Date,
  livekitRoomName: String,
  participants: [{
    userId: mongoose.Schema.Types.ObjectId,
    joinedAt: Date,
    leftAt: Date
  }],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const LiveSession = mongoose.model('LiveSession', liveSessionSchema);

async function setup() {
  try {
    console.log('\n🚀 Setting up video test environment...\n');

    // 1. Create users
    const hashedPassword = await bcrypt.hash('test123', 10);

    // Check if users exist
    let instructor = await User.findOne({ email: 'teacher@test.com' });
    let student = await User.findOne({ email: 'student@test.com' });

    if (!instructor) {
      instructor = await User.create({
        name: 'Test Teacher',
        email: 'teacher@test.com',
        password: hashedPassword,
        roles: ['instructor', 'student']
      });
      console.log('✅ Created instructor: teacher@test.com / test123');
    } else {
      console.log('✅ Instructor already exists: teacher@test.com');
    }

    if (!student) {
      student = await User.create({
        name: 'Test Student',
        email: 'student@test.com',
        password: hashedPassword,
        roles: ['student']
      });
      console.log('✅ Created student: student@test.com / test123');
    } else {
      console.log('✅ Student already exists: student@test.com');
    }

    // 2. Delete all old demo sessions
    const deleted = await LiveSession.deleteMany({
      $or: [
        { title: { $regex: /demo|test/i } },
        { description: { $regex: /demo/i } }
      ]
    });
    console.log(`\n🗑️  Deleted ${deleted.deletedCount} old test sessions`);

    // 3. Create a new real session
    const roomName = `session-${Date.now()}-${instructor._id}`;
    const scheduledTime = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes from now

    const session = await LiveSession.create({
      instructor: instructor._id,
      student: student._id,
      title: 'Video Test Session',
      description: 'Real LiveKit video call test',
      status: 'scheduled',
      scheduledStartTime: scheduledTime,
      livekitRoomName: roomName,
      participants: []
    });

    await session.populate([
      { path: 'instructor', select: 'name email' },
      { path: 'student', select: 'name email' }
    ]);

    console.log('\n✅ Created real session:');
    console.log(`   ID: ${session._id}`);
    console.log(`   Title: ${session.title}`);
    console.log(`   Instructor: ${session.instructor.name}`);
    console.log(`   Student: ${session.student.name}`);
    console.log(`   Scheduled: ${session.scheduledStartTime.toLocaleString()}`);
    console.log(`   LiveKit Room: ${session.livekitRoomName}`);

    console.log('\n📝 HOW TO TEST:');
    console.log('   1. Go to http://localhost:5173');
    console.log('   2. Login as: teacher@test.com / test123');
    console.log('   3. Go to "Sessions" page');
    console.log(`   4. Click "Join Session" on "${session.title}"`);
    console.log('   5. Browser will ask for camera permission!');
    console.log('   6. Click Allow - VIDEO WORKS! 🎥\n');

  } catch (error) {
    console.error('❌ Setup error:', error);
    throw error;
  }
}

setup()
  .then(() => {
    console.log('✅ Setup complete!\n');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Setup failed:', err);
    process.exit(1);
  });
