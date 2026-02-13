const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { ingestPDF, ingestText } = require("../ai/ingest");
const adminAuth = require("../middleware/adminAuth");

const fs = require("fs");
const path = require("path");

const VECTOR_FILE = path.join(__dirname, "..", "vectors", "knowledge.json");

// ============================
// Upload PDF
// ============================
router.post("/upload",adminAuth, upload.single("file"), async (req, res) => {
  try {
    await ingestPDF(req.file.path, req.file.originalname);
    res.json({ message: "File ingested successfully" });
  } catch (err) {
    console.error("Upload failed:", err.message);
    res.status(500).json({ error: "Ingestion failed" });
  }
});


router.get("/", adminAuth, (req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "..", "views", "admin.html")
  );
});


router.get("/admin", adminAuth, (req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "..", "views", "admin.html")
  );
});

router.get("/admin.html", adminAuth, (req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "..", "views", "admin.html")
  );
});








// ============================
// List documents
// ============================
router.get("/documents", (req, res) => {
  try {
    if (!fs.existsSync(VECTOR_FILE)) {
      return res.json([]);
    }

    const data = JSON.parse(fs.readFileSync(VECTOR_FILE, "utf8"));

    // Group by source
    const grouped = {};

    data.forEach(v => {
      const source = v.source || "Unknown";
      if (!grouped[source]) {
        grouped[source] = {
          source,
          type: v.type || "pdf",
          createdAt: v.createdAt || null
        };
      }
    });

    res.json(Object.values(grouped));
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// ============================
// Add Text Knowledge
// ============================
router.post("/text",adminAuth, async (req, res) => {
  try {
    const { text, source } = req.body;

    await ingestText(text, source || "Manual Text");

    res.json({ message: "Text stored successfully" });
  } catch (err) {
    console.error("Text ingestion failed:", err.message);
    res.status(500).json({ error: "Text ingestion failed" });
  }
});


// ============================
// Delete document
// ============================
router.delete("/documents/:source", (req, res) => {
  try {
    const { source } = req.params;

    if (!fs.existsSync(VECTOR_FILE)) {
      return res.json({ success: true });
    }

    let data = JSON.parse(fs.readFileSync(VECTOR_FILE, "utf8"));

    data = data.filter(v => v.source !== source);

    fs.writeFileSync(VECTOR_FILE, JSON.stringify(data, null, 2));

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete failed" });
  }
});

module.exports = router;
