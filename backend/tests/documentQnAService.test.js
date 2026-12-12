jest.mock("../config/openrouter", () => ({}));

const {
  extractDocumentText,
  splitIntoChunks,
  cosineSimilarity
} = require("../services/documentQnAService");

describe("Document Q&A utilities", () => {
  test("normalizes text and creates overlapping chunks", async () => {
    const text = "a".repeat(2200);
    const extracted = await extractDocumentText({
      originalname: "notes.txt",
      buffer: Buffer.from(`\uFEFF${text}`)
    });
    const chunks = splitIntoChunks(extracted);

    expect(chunks).toHaveLength(3);
    expect(chunks[0]).toHaveLength(1200);
    expect(chunks[1].slice(0, 200)).toBe(chunks[0].slice(-200));
    expect(chunks.join("").length).toBeGreaterThan(text.length);
  });

  test("rejects documents that contain no readable text", async () => {
    await expect(
      extractDocumentText({
        originalname: "empty.txt",
        buffer: Buffer.from(" \n ")
      })
    ).rejects.toMatchObject({ statusCode: 422 });
  });

  test("ranks vectors by cosine direction and handles zero vectors", () => {
    expect(cosineSimilarity([1, 0], [10, 0])).toBe(1);
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0);
    expect(cosineSimilarity([0, 0], [1, 0])).toBe(0);
    expect(cosineSimilarity([1], [1, 0])).toBe(0);
  });
});
