/**
 * Basic integration test for the auth flow, using an in-memory-like approach.
 * Requires a running MongoDB test instance (set MONGO_URI to a test DB before running).
 */
const request = require("supertest");
const mongoose = require("mongoose");
require("dotenv").config();
const { app } = require("../src/index");
const User = require("../src/models/User");

const testUser = { name: "Test User", email: "testuser@example.com", password: "password123" };

beforeAll(async () => {
  await mongoose.connection.asPromise();
  await User.deleteMany({ email: testUser.email });
});

afterAll(async () => {
  await User.deleteMany({ email: testUser.email });
  await mongoose.connection.close();
});

describe("Auth flow", () => {
  it("registers a new user", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.accessToken).toBeDefined();
  });

  it("rejects duplicate registration", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(409);
  });

  it("logs in with correct credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });

  it("rejects login with wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testUser.email,
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(401);
  });
});
