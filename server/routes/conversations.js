const express = require("express");
const router = express.Router();
const db = require("../db"); // your DB connection

// Create new conversation
router.post("/new", async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [result] = await db.query(
      "INSERT INTO conversations (user_id, title) VALUES (?, ?)",
      [userId, "New Chat"]
    );

    res.json({ id: result.insertId });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

// Get user conversations
router.get("/", async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [rows] = await db.query(
      "SELECT * FROM conversations WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    res.json(rows);

  } catch (err) {
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});


module.exports = router;
