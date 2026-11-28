const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Define User schema (simplified)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  roles: [String],
  skills: [{
    skill: mongoose.Schema.Types.ObjectId,
    level: String
  }]
});

const User = mongoose.model('User', userSchema);

async function createTestUsers() {
  try {
    // Check if test users already exist
    const existingUsers = await User.find({
      email: { $in: ['instructor@test.com', 'student1@test.com', 'student2@test.com'] }
    });

    if (existingUsers.length > 0) {
      console.log('✅ Test users already exist:');
      existingUsers.forEach(user => {
        console.log(`   - ${user.name} (${user.email}) - ID: ${user._id}`);
      });
      return existingUsers;
    }

    // Create test users
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = await User.insertMany([
      {
        name: 'Test Instructor',
        email: 'instructor@test.com',
        password: hashedPassword,
        roles: ['instructor', 'student']
      },
      {
        name: 'Alex Thompson',
        email: 'student1@test.com',
        password: hashedPassword,
        roles: ['student']
      },
      {
        name: 'Jamie Rodriguez',
        email: 'student2@test.com',
        password: hashedPassword,
        roles: ['student']
      }
    ]);

    console.log('✅ Test users created:');
    users.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - ID: ${user._id}`);
    });

    return users;
  } catch (error) {
    console.error('❌ Error creating test users:', error);
    throw error;
  }
}

createTestUsers()
  .then(() => {
    console.log('\n✅ Setup complete!');
    console.log('\n📝 Login credentials:');
    console.log('   Instructor: instructor@test.com / password123');
    console.log('   Student 1: student1@test.com / password123');
    console.log('   Student 2: student2@test.com / password123');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Setup failed:', err);
    process.exit(1);
  });
