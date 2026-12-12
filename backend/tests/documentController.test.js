jest.mock("../utils/uploadToCloudinary", () =>
  jest.fn().mockResolvedValue("https://example.test/attachment")
);
jest.mock("../services/documentQnAService", () => ({
  prepareDocumentChunks: jest.fn(
    async ({ file, userId, taskId, documentId }) => [
      {
        userId,
        taskId,
        documentId,
        filename: file.originalname,
        chunkIndex: 0,
        text: "The policy allows remote work.",
        embedding: [0.1, 0.2]
      }
    ]
  ),
  askAboutDocument: jest.fn(async () => ({
    answer: "Remote work is allowed [1].",
    sources: [
      {
        reference: 1,
        filename: "policy.txt",
        excerpt: 1,
        text: "The policy allows remote work."
      }
    ]
  }))
}));

const request = require("supertest");
const bcrypt = require("bcryptjs");
const { app } = require("../server");
const User = require("../models/User");
const Task = require("../models/Task");
const DocumentChunk = require("../models/DocumentChunk");

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "jest-test-secret-key";

describe("Task attachment Q&A API", () => {
  let user;
  let cookie;

  beforeEach(async () => {
    await User.deleteMany({});
    await Task.deleteMany({});
    await DocumentChunk.deleteMany({});

    const password = "password123";
    user = await User.create({
      name: "Document Test User",
      email: "document-user@example.com",
      password: await bcrypt.hash(password, 12),
      role: "Member"
    });

    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password });

    cookie = login.headers["set-cookie"];
  });

  test("requires an owned task with an indexed document", async () => {
    const task = await Task.create({
      title: "Read policy document",
      dueDate: "2027-01-15T10:00:00.000Z",
      createdBy: user._id
    });

    const response = await request(app)
      .post(`/api/ai/attachments/${task._id}/ask`)
      .set("Cookie", cookie)
      .send({ question: "What is the policy?" });

    expect(response.statusCode).toBe(409);
    expect(response.body.message).toMatch(/upload a text document/i);
  });

  test("does not disclose another user's task", async () => {
    const otherUser = await User.create({
      name: "Other Document User",
      email: "other-document-user@example.com",
      password: await bcrypt.hash("password123", 12),
      role: "Member"
    });
    const task = await Task.create({
      title: "Private document",
      dueDate: "2027-01-15T10:00:00.000Z",
      createdBy: otherUser._id,
      attachmentDocumentId: "private-document"
    });

    const response = await request(app)
      .post(`/api/ai/attachments/${task._id}/ask`)
      .set("Cookie", cookie)
      .send({ question: "What is inside?" });

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("Task not found");
  });

  test("stores indexed document chunks for the uploaded task attachment", async () => {
    const task = await Task.create({
      title: "Read policy document",
      dueDate: "2027-01-15T10:00:00.000Z",
      createdBy: user._id
    });

    const response = await request(app)
      .post(`/api/tasks/${task._id}/attachment`)
      .set("Cookie", cookie)
      .attach("attachment", Buffer.from("The policy allows remote work."), {
        filename: "policy.txt",
        contentType: "text/plain"
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.attachmentName).toBe("policy.txt");
    expect(response.body.data.attachmentDocumentId).toBeTruthy();

    const storedChunks = await DocumentChunk.find({
      taskId: task._id,
      userId: user._id
    }).select("+embedding");

    expect(storedChunks).toHaveLength(1);
    expect(storedChunks[0].text).toBe("The policy allows remote work.");
    expect(storedChunks[0].embedding).toEqual([0.1, 0.2]);
  });

  test("answers questions using only an owned task attachment", async () => {
    const task = await Task.create({
      title: "Read policy document",
      dueDate: "2027-01-15T10:00:00.000Z",
      createdBy: user._id,
      attachmentDocumentId: "policy-document"
    });

    const response = await request(app)
      .post(`/api/ai/attachments/${task._id}/ask`)
      .set("Cookie", cookie)
      .send({ question: "Can I work remotely?" });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.answer).toBe("Remote work is allowed [1].");
    expect(response.body.data.sources[0].filename).toBe("policy.txt");
  });
});
