const express = require("express");
const router = express.Router();
const OpenAI = require("openai");
const retrieveRelevantChunks = require("../ai/retrieve");
const db = require("../db");

require("dotenv").config({ path: "./config/.env" });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


// ==========================
// Send message (session-based)
// ==========================
router.post("/", async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    let convId = conversationId;

    const userId = req.session.user?.id;

    if (!message) {
      return res.status(400).json({ error: "No message provided" });
    }

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // 1. Create conversation if none provided
    if (!convId) {
      const title = message.substring(0, 30);

      const [result] = await db.execute(
        "INSERT INTO conversations (user_id, title) VALUES (?, ?)",
        [userId, title]
      );

      convId = result.insertId;
    }

    // 2. Save user message
    await db.execute(
      "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)",
      [convId, "user", message]
    );

    // 3. Get last 10 messages
    const [rows] = await db.execute(
      "SELECT role, content FROM messages WHERE conversation_id=? ORDER BY id DESC LIMIT 10",
      [convId]
    );

    const history = rows.reverse();

    // 4. Retrieve knowledge context
    const chunks = await retrieveRelevantChunks(message, 3);

const context = chunks
  .map(c => `[Source: ${c.source}]\n${c.text}`)
  .join("\n\n");


    // 5. Ask OpenAI
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are WabiAI, a helpful and intelligent AI assistant.

Rules:
- Maintain conversation flow.
- Understand follow-up questions.
- Use context if relevant.
- If not relevant, answer normally.
- Be friendly and helpful.

Context:
${context}`,
        },
        ...history,
      ],
    });

    const reply = completion.choices[0].message.content;

    // 6. Save AI reply
    await db.execute(
      "INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)",
      [convId, "assistant", reply]
    );

    // 7. Send response
    res.json({
      reply,
      conversationId: convId,
    });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat failed" });
  }
});


// ==========================
// Get messages of a conversation
// ==========================
router.get("/messages/:conversationId", async (req, res) => {
  try {
    const userId = req.session.user?.id;
    const { conversationId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Make sure the conversation belongs to this user
    const [conv] = await db.execute(
      "SELECT id FROM conversations WHERE id=? AND user_id=?",
      [conversationId, userId]
    );

    if (conv.length === 0) {
      return res.json([]);
    }

    const [messages] = await db.execute(
      "SELECT role, content FROM messages WHERE conversation_id=? ORDER BY id ASC",
      [conversationId]
    );

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});


// ==========================
// Get all conversations (sidebar)
// ==========================
router.get("/conversations", async (req, res) => {
  try {
    const userId = req.session.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const [convos] = await db.execute(
      "SELECT id, title FROM conversations WHERE user_id=? ORDER BY id DESC",
      [userId]
    );

    res.json(convos);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

module.exports = router;
