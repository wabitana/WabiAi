const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");

const router = express.Router();


// Signup
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashed]
    );

    // Log the user in immediately after signup
    req.session.user = {
      id: result.insertId,
      email,
      name,
    };

    res.json({ message: "User created" });
  } catch (err) {
    res.status(500).json({ error: "User already exists or DB error" });
  }
});


// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await db.execute(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // include photo here
  req.session.user = {
    id: user.id,
    email: user.email,
    name: user.name,
    photo: user.photo || null
  };

  res.json({ success: true, redirect: "/dashboard" });
});


// Get current logged in user
router.get("/me", async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not logged in" });
  }

  const userId = req.session.user.id;

  const [rows] = await db.execute(
    "SELECT id, name, email, photo FROM users WHERE id = ?",
    [userId]
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json(rows[0]);
});









module.exports = router;
