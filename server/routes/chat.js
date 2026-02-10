const express = require("express");
const router = express.Router();

router.post("/", (req, res) => {
  res.json({ reply: "Chat endpoint working" });
});

module.exports = router;
