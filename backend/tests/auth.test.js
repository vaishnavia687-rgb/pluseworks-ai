
const request = require("supertest");
const bcrypt = require("bcryptjs");

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "jest-test-secret-key";

const { app } = require("../server");
const User = require("../models/User");

describe("Authentication API Tests", () => {
  const testUser = {
    name: "Test User",
    email: "testuser@example.com",
    password: "password123"
  };
  beforeEach(async () => {
  await User.deleteMany({});
});

  // REGISTER TESTS
  describe("POST /api/auth/register", () => {
    test("should register a new user", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testUser.email);
      expect(response.body.data.password).toBeUndefined();
    });

    test("should reject duplicate email", async () => {
      const hashedPassword = await bcrypt.hash(
        testUser.password,
        12
      );

      await User.create({
        ...testUser,
        password: hashedPassword
      });

      const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

      expect(response.statusCode).toBe(409);
      expect(response.body.success).toBe(false);
    });
  });

  // LOGIN TESTS
  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash(
        testUser.password,
        12
      );

      await User.create({
        ...testUser,
        password: hashedPassword
      });
    });

    test("should login with valid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const cookies = response.headers["set-cookie"];

      expect(cookies).toBeDefined();
      expect(cookies.some(cookie => cookie.startsWith("token=")))
        .toBe(true);

      expect(response.body.data.password).toBeUndefined();
    });

    test("should reject incorrect password", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: "wrongpassword"
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test("should reject unknown email", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "unknown@example.com",
          password: testUser.password
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // PROTECTED ROUTE TESTS
  describe("GET /api/auth/me", () => {
    test("should return current user after login", async () => {
      const hashedPassword = await bcrypt.hash(
        testUser.password,
        12
      );

      await User.create({
        ...testUser,
        password: hashedPassword
      });

      const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password
        });

      const cookies = loginResponse.headers["set-cookie"];

      const response = await request(app)
        .get("/api/auth/me")
        .set("Cookie", cookies);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testUser.email);
    });

    test("should reject request without authentication", async () => {
      const response = await request(app)
        .get("/api/auth/me");

      expect(response.statusCode).toBe(401);
    });
  });

  // LOGOUT TEST
  describe("POST /api/auth/logout", () => {
    test("should logout authenticated user", async () => {
      const hashedPassword = await bcrypt.hash(
        testUser.password,
        12
      );

      await User.create({
        ...testUser,
        password: hashedPassword
      });

      const loginResponse = await request(app)
        .post("/api/auth/login")
        .send({
          email: testUser.email,
          password: testUser.password
        });

      const cookies = loginResponse.headers["set-cookie"];

      const response = await request(app)
        .post("/api/auth/logout")
        .set("Cookie", cookies);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Logout successful");
    });
  });
});
