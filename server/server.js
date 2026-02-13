require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");
const cors = require("cors");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const db = require("./db");
const multer = require("multer");
const bcrypt = require("bcrypt");
const fs = require("fs");


const authRoutes = require("./routes/auth");
const chatRoutes = require("./routes/chat");
const requireAuth = require("./middleware/authMiddleware");
const adminRoutes = require("./routes/admin");
const conversations = require("./routes/conversations");
const adminAuthRoutes = require("./routes/adminAuth");
const contactRoute = require("./routes/contact");







const app = express();

// =============================
// Middleware
// =============================
app.use(cors({
  origin: `http://localhost:${process.env.PORT || 3000}`,
  credentials: true
}));

app.use(express.json());

// =============================
// Session configuration
// =============================
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // true in production with HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    },
  })
);

// =============================
// Passport Setup
// =============================
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email FROM users WHERE id = ?",
      [id]
    );
    done(null, rows[0]);
  } catch (err) {
    done(err, null);
  }
});

// Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const name = profile.displayName;

        const [rows] = await db.execute(
          "SELECT * FROM users WHERE email = ?",
          [email]
        );

        let user;

        if (rows.length === 0) {
          const [result] = await db.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, "GOOGLE"]
          );

          user = {
            id: result.insertId,
            name,
            email
          };
        } else {
          user = rows[0];
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// =============================
// Static frontend
// =============================
app.use(express.static(path.join(__dirname, "../public")));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));




// =============================
// API routes
// =============================
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/admin", adminRoutes);
app.use("/api/conversations", conversations);
app.use("/", adminAuthRoutes);
app.use("/contact", contactRoute);
// =============================
// Google OAuth routes
// =============================
app.get("/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"]
  })
);

app.get("/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/auth"
  }),
  (req, res) => {
    // Save user into session like normal login
    req.session.user = {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name
    };

    res.redirect("/dashboard");
  }
);


// =============================
// Page routes
// =============================

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// Auth page
app.get("/auth", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/auth.html"));
});

// Protected dashboard
app.get("/dashboard", requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "../public/dashboard.html"));
});

// Logout
app.get("/logout", (req, res) => {
  req.logout(() => {
    req.session.destroy(() => {
      res.redirect("/auth");
    });
  });
});


const uploadDir = path.join(__dirname, "uploads", "profiles");


if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}



const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});


const upload = multer({ storage: storage });



app.post("/api/update-profile", upload.single("profilePhoto"), async (req, res) => {
    const { name, email, password } = req.body;
    const userId = req.session.user?.id;

    if (!userId) {
        return res.json({ success: false, message: "Not authenticated" });
    }

    try {
        let photoPath = null;

        // If user uploaded a file
        if (req.file) {
            photoPath = "/uploads/profiles/" + req.file.filename;

            await db.execute(
                "UPDATE users SET photo=? WHERE id=?",
                [photoPath, userId]
            );
        }

        if (name) {
            await db.execute(
                "UPDATE users SET name=? WHERE id=?",
                [name, userId]
            );
        }

        if (email) {
            await db.execute(
                "UPDATE users SET email=? WHERE id=?",
                [email, userId]
            );
        }

        if (password) {
            const hash = await bcrypt.hash(password, 10);
            await db.execute(
                "UPDATE users SET password=? WHERE id=?",
                [hash, userId]
            );
        }

        // Get updated user (full data)
        const [rows] = await db.execute(
            "SELECT id, name, email, photo FROM users WHERE id=?",
            [userId]
        );

        // Update session user
        req.session.user = rows[0];

        res.json({
            success: true,
            user: rows[0]
        });

    } catch (err) {
        console.error(err);
        res.json({ success: false, message: "Database error" });
    }
});











// =============================
// Start server
// =============================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});