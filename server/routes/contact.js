const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

require("dotenv").config({ path: "./config/.env" });

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: "All fields required" });
    }

   const mailOptions = {
  from: `"WabiAI — Website Contact" <${process.env.EMAIL_USER}>`,
  to: process.env.EMAIL_RECEIVER,
  replyTo: email,
  subject: `🔔 New Website Inquiry | ${name}`,
  text: `
New Website Message

Name: ${name}
Email: ${email}
Date: ${new Date().toLocaleString()}

Message:
${message}
  `,
  html: `
  <div style="font-family: Arial, sans-serif; background-color: #0f172a; padding: 40px 20px;">
    <div style="max-width: 600px; margin: auto; background: #111827; border-radius: 16px; padding: 30px; color: #ffffff;">
      
      <h2 style="margin-top: 0; font-size: 24px; font-weight: bold; letter-spacing: 1px;">
        📩 New Website Inquiry
      </h2>

      <p style="color: #9ca3af; font-size: 14px; margin-bottom: 25px;">
        You’ve received a new message from the WabiAI website.
      </p>

      <div style="margin-bottom: 20px;">
        <p style="margin: 0;"><strong>Name:</strong> ${name}</p>
        <p style="margin: 0;"><strong>Email:</strong> ${email}</p>
        <p style="margin: 0;"><strong>Date:</strong> ${new Date().toLocaleString()}</p>
      </div>

      <div style="margin-top: 25px;">
        <p style="margin-bottom: 8px;"><strong>Message:</strong></p>
        <div style="background: #1f2937; padding: 15px; border-radius: 10px; line-height: 1.6;">
          ${message.replace(/\n/g, "<br>")}
        </div>
      </div>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #374151;" />

      <p style="font-size: 12px; color: #6b7280; text-align: center;">
        WabiAI System • Automated Notification • Do Not Reply Directly
      </p>

    </div>
  </div>
  `,
};


    await transporter.sendMail(mailOptions);

    res.json({ message: "Message sent successfully" });
  } catch (err) {
    console.error("Email error:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
});

module.exports = router;
