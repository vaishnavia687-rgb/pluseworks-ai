
const request = require("supertest");
const bcrypt = require("bcryptjs");

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "jest-test-secret-key";

const { app } = require("../server");
const User = require("../models/User");
const Task = require("../models/Task");
const Activity = require("../models/Activity");

// Helper: Create a user and log in
const createAuthenticatedUser = async (email) => {
  const password = "password123";

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: "Task Test User",
    email,
    password: hashedPassword,
    role: "Member"
  });

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({ email, password });

  return {
    user,
    cookie: loginResponse.headers["set-cookie"]
  };
};

describe("Task CRUD API Tests", () => {
  let user;
  let cookie;

  const taskData = {
    title: "Complete Jest Testing",
    description: "Write automated CRUD tests",
    priority: "High",
    status: "Pending",
    dueDate: "2027-01-15T10:00:00.000Z"
  };

 beforeEach(async () => {
  // Clear test data before every test
  await User.deleteMany({});
  await Task.deleteMany({});
  await Activity.deleteMany({});

  const auth = await createAuthenticatedUser(
    "taskuser@example.com"
  );

  user = auth.user;
  cookie = auth.cookie;
});

  // CREATE TASK
  describe("POST /api/tasks", () => {
    test("should create a new task", async () => {
      const response = await request(app)
        .post("/api/tasks")
        .set("Cookie", cookie)
        .send(taskData);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(taskData.title);
      expect(response.body.data.createdBy).toBe(
        user._id.toString()
      );

      expect(await Activity.countDocuments()).toBe(1);
    });

    test("should reject task with invalid title", async () => {
      const response = await request(app)
        .post("/api/tasks")
        .set("Cookie", cookie)
        .send({
          ...taskData,
          title: "AB"
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject unauthenticated task creation", async () => {
      const response = await request(app)
        .post("/api/tasks")
        .send(taskData);

      expect(response.statusCode).toBe(401);
    });
  });

  // GET ALL TASKS
  describe("GET /api/tasks", () => {
    test("should return only logged-in user's tasks", async () => {
      const otherUser = await User.create({
        name: "Other User",
        email: "other@example.com",
        password: await bcrypt.hash("password123", 12)
      });

      await Task.create([
        {
          ...taskData,
          createdBy: user._id
        },
        {
          ...taskData,
          title: "Other User Task",
          createdBy: otherUser._id
        }
      ]);

      const response = await request(app)
        .get("/api/tasks")
        .set("Cookie", cookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].title).toBe(taskData.title);
    });
  });

  // GET TASK BY ID
  describe("GET /api/tasks/:id", () => {
    test("should return task by ID", async () => {
      const task = await Task.create({
        ...taskData,
        createdBy: user._id
      });

      const response = await request(app)
        .get(`/api/tasks/${task._id}`)
        .set("Cookie", cookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.data._id).toBe(task._id.toString());
    });

    test("should reject access to another user's task", async () => {
      const otherUser = await User.create({
        name: "Other User",
        email: "other@example.com",
        password: await bcrypt.hash("password123", 12)
      });

      const task = await Task.create({
        ...taskData,
        createdBy: otherUser._id
      });

      const response = await request(app)
        .get(`/api/tasks/${task._id}`)
        .set("Cookie", cookie);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  // UPDATE TASK
  describe("PUT /api/tasks/:id", () => {
    test("should update an existing task", async () => {
      const task = await Task.create({
        ...taskData,
        createdBy: user._id
      });

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set("Cookie", cookie)
        .send({
          title: "Updated Jest Task",
          status: "Completed"
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe("Updated Jest Task");
      expect(response.body.data.status).toBe("Completed");
    });

    test("should reject updating another user's task", async () => {
      const otherUser = await User.create({
        name: "Other User",
        email: "other@example.com",
        password: await bcrypt.hash("password123", 12)
      });

      const task = await Task.create({
        ...taskData,
        createdBy: otherUser._id
      });

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set("Cookie", cookie)
        .send({
          title: "Unauthorized Update"
        });

      expect(response.statusCode).toBe(404);
    });
  });

  // DELETE TASK
  describe("DELETE /api/tasks/:id", () => {
    test("should delete an existing task", async () => {
      const task = await Task.create({
        ...taskData,
        createdBy: user._id
      });

      const response = await request(app)
        .delete(`/api/tasks/${task._id}`)
        .set("Cookie", cookie);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedTask = await Task.findById(task._id);

      expect(deletedTask).toBeNull();
    });

    test("should reject deleting another user's task", async () => {
      const otherUser = await User.create({
        name: "Other User",
        email: "other@example.com",
        password: await bcrypt.hash("password123", 12)
      });

      const task = await Task.create({
        ...taskData,
        createdBy: otherUser._id
      });

      const response = await request(app)
        .delete(`/api/tasks/${task._id}`)
        .set("Cookie", cookie);

      expect(response.statusCode).toBe(404);
    });
  });
});
