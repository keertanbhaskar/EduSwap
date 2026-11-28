/**
 * Seeds the database with sample users, skills, and requests for demoing
 * the platform / generating screenshots for the IEEE paper.
 * Run: npm run seed
 */
require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Skill = require("../models/Skill");
const Request = require("../models/Request");

const skillsData = [
  { name: "Python", category: "Programming", difficulty: "beginner" },
  { name: "Cyber Security", category: "Security", difficulty: "intermediate" },
  { name: "React", category: "Programming", difficulty: "intermediate" },
  { name: "Data Science", category: "Data", difficulty: "advanced" },
  { name: "UI/UX Design", category: "Design", difficulty: "beginner" },
  { name: "Public Speaking", category: "Soft Skills", difficulty: "beginner" },
];

const usersData = [
  {
    name: "Aditi Rao", email: "aditi@example.com", password: "password123",
    roles: ["mentor", "student"], activeRole: "mentor",
    skillsOffered: [{ name: "Python", level: "advanced" }],
    skillsWanted: [{ name: "Cyber Security", level: "beginner" }],
    bio: "Backend engineer who loves teaching Python.", reputationScore: 4.8, isVerified: true,
  },
  {
    name: "Rohan Mehta", email: "rohan@example.com", password: "password123",
    roles: ["mentor", "student"], activeRole: "mentor",
    skillsOffered: [{ name: "Cyber Security", level: "advanced" }],
    skillsWanted: [{ name: "Python", level: "beginner" }],
    bio: "Security researcher, CTF player.", reputationScore: 4.6, isVerified: true,
  },
  {
    name: "Sara Khan", email: "sara@example.com", password: "password123",
    roles: ["student"], activeRole: "student",
    skillsOffered: [{ name: "UI/UX Design", level: "intermediate" }],
    skillsWanted: [{ name: "React", level: "beginner" }],
    bio: "Product designer learning to code.", reputationScore: 4.2,
  },
];

async function run() {
  await connectDB();
  await Promise.all([Skill.deleteMany({}), User.deleteMany({}), Request.deleteMany({})]);

  await Skill.insertMany(skillsData);
  const users = await User.create(usersData);
  console.log(`Seeded ${users.length} users and ${skillsData.length} skills`);

  await Request.create({
    sender: users[2]._id,
    receiver: users[0]._id,
    skillWanted: "Python",
    skillOffered: "UI/UX Design",
    message: "Would love to trade design help for Python lessons!",
  });

  console.log("Seed complete");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
