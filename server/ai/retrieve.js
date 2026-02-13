const fs = require("fs");
const path = require("path");
const getEmbedding = require("./embeddings");

const VECTOR_FILE = path.join(__dirname, "..", "vectors", "knowledge.json");

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function loadVectors() {
  if (!fs.existsSync(VECTOR_FILE)) return [];
  return JSON.parse(fs.readFileSync(VECTOR_FILE, "utf8"));
}

async function retrieveRelevantChunks(query, topK = 3) {
  const vectors = loadVectors();
  if (vectors.length === 0) return [];

  const queryEmbedding = await getEmbedding(query);

 const scored = vectors.map(v => ({
  text: v.text,
  source: v.source || "unknown",
  score: cosineSimilarity(queryEmbedding, v.embedding),
}));


  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);

}

module.exports = retrieveRelevantChunks;
