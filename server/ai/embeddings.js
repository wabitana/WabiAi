const OpenAI = require("openai");
require("dotenv").config({ path: "./config/.env" });

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function getEmbedding(text) {
  const response = await client.embeddings.create({
    model: "text-embedding-3-small", // ✅ correct embedding model
    input: text,
  });

  return response.data[0].embedding;
}

module.exports = getEmbedding;
