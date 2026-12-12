
const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const isImage = file.mimetype.startsWith("image/");
  const isPdf = extension === ".pdf" && file.mimetype === "application/pdf";
  const isDocx =
    extension === ".docx" &&
    file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const isText =
    [".txt", ".md"].includes(extension) &&
    ["text/plain", "text/markdown", "application/octet-stream"].includes(
      file.mimetype
    );

  if (isImage || isPdf || isDocx || isText) {
    cb(null, true);
  } else {
    cb(
      Object.assign(
        new Error("Upload an image or a PDF, DOCX, TXT, or Markdown document"),
        { statusCode: 400 }
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024
  },
  fileFilter
});

module.exports = upload;
