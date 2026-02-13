const fs = require("fs");
const pdfParse = require("pdf-parse");
const getEmbedding = require("./embeddings");
const path = require("path");
require("dotenv").config({ path: "./config/.env" });

const VECTOR_FILE = path.join(__dirname, "..", "vectors", "knowledge.json");


// ==============================
// Split text into chunks
// ==============================
function splitText(text, size = 500) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}


// ==============================
// Load existing vectors
// ==============================
function loadVectors() {
  try {
    if (!fs.existsSync(VECTOR_FILE)) return [];

    const content = fs.readFileSync(VECTOR_FILE, "utf8");
    if (!content.trim()) return [];

    return JSON.parse(content);
  } catch (err) {
    console.log("Vector file corrupted. Resetting...");
    return [];
  }
}


// ==============================
// Save vectors
// ==============================
function saveVectors(vectors) {
  fs.writeFileSync(VECTOR_FILE, JSON.stringify(vectors, null, 2));
}


// ==============================
// Main PDF ingestion function
// ==============================
async function ingestPDF(filePath, sourceName = "PDF Upload") {
  console.log("Reading file:", filePath);

  const buffer = fs.readFileSync(filePath);

  let text = "";
  try {
    const data = await pdfParse(buffer);
    text = data.text;
  } catch (err) {
    console.error("PDF parsing error:", err.message);
    throw new Error("Invalid or scanned PDF");
  }

  // Split into chunks
  const chunks = splitText(text);
  console.log("Chunks created:", chunks.length);

  const vectors = loadVectors();

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i].trim();
    if (!chunk) continue;

    const embedding = await getEmbedding(chunk);

    vectors.push({
      id: `chunk-${Date.now()}-${i}`,
      text: chunk,
      embedding,
      source: sourceName   // ← important for admin UI
    });
  }

  saveVectors(vectors);
  console.log("Saved", vectors.length, "chunks to knowledge.json");
}


// ==============================
// Text ingestion (for website content or manual text)
// ==============================
async function ingestText(rawText, sourceName = "Manual Text") {
  if (!rawText || !rawText.trim()) {
    throw new Error("Empty text");
  }

  const chunks = splitText(rawText);
  console.log("Text chunks created:", chunks.length);

  const vectors = loadVectors();

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i].trim();
    if (!chunk) continue;

    const embedding = await getEmbedding(chunk);

    vectors.push({
      id: `text-${Date.now()}-${i}`,
      text: chunk,
      embedding,
      source: sourceName
    });
  }

  saveVectors(vectors);
  console.log("Text saved to knowledge.json");
}


module.exports = {
  ingestPDF,
  ingestText
};

