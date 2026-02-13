const express = require("express");
const router = express.Router();
const db = require("../db");
const path = require("path");


// =======================
// Admin Login
// =======================
router.post("/adminlogin", async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await db.execute(
      "SELECT id, username FROM admins WHERE username=? AND password=?",
      [username, password]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid admin credentials" });
    }

    // Create admin session
    req.session.admin = rows[0];

    res.json({ message: "Admin login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Admin login failed" });
  }
});


// =======================
// Show Admin Login Page
// =======================
router.get("/adminlogin", (req, res) => {
  res.sendFile(
    path.join(__dirname, "..", "..", "public", "adminlogin.html")
  );
});

router.get("/adminlogout", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "adminlogin.html"));
});


// =======================
// Admin Logout
// =======================
router.post("/adminlogout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Admin logged out" });
  });
});

module.exports = router;
