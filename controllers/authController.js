const db = require("../config/db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const mailer = require("../config/mail");

const {
  generateAccessToken,
  generateRefreshToken
} = require("../utils/token");

exports.register = (req, res) => {
  const { name, email, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hash],
    err => {
      if (err) return res.status(400).json({ message: "Email exists" });
      res.status(201).json({ message: "Registered successfully" });
    }
  );
};

exports.login = (req, res) => {
  const { email, password, remember } = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], (err, rows) => {
    if (!rows.length) return res.status(401).json({ message: "Invalid login" });

    const user = rows[0];
    if (!bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: "Invalid login" });

    const payload = { id: user.id, email: user.email };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    if (remember) {
      db.query("UPDATE users SET remember_token=? WHERE id=?",
        [refreshToken, user.id]);
    }

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: remember ? 7 * 24 * 60 * 60 * 1000 : null
    });

    res.json({ message: "Login success" });
  });
};

exports.forgotPassword = (req, res) => {
  const { email } = req.body;

  // Generate token & expiry
  const token = crypto.randomBytes(32).toString("hex");
  const expires = Date.now() + 15 * 60 * 1000; // 15 minutes

  // Update DB
  db.query(
    "UPDATE users SET reset_token=?, reset_expires=? WHERE email=?",
    [token, expires, email],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "Email not found" });

      const link = `http://localhost:3000/api/auth/reset-password/${token}`;

      // Send Email
      mailer.sendMail(
        {
          from: process.env.EMAIL_USER,   // 🔥 Must match SMTP login
          to: email,
          subject: "Reset Password",
          html: `<p>You requested a password reset:</p><a href="${link}">Reset Password</a>`,
          envelope: {
            from: process.env.EMAIL_USER, // ensures correct envelope
            to: email
          }
        },
        (err, info) => {
          if (err) {
            console.log("Mail Error:", err);
            return res.status(500).json({ message: "Failed to send email" });
          }
          console.log("Mail Sent:", info.response);
          res.json({ message: "Reset link sent successfully" });
        }
      );
    }
  );
};


exports.resetPassword = (req, res) => {
  const { token, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  db.query(
    "SELECT * FROM users WHERE reset_token=? AND reset_expires > ?",
    [token, Date.now()],
    (err, rows) => {
      if (!rows.length)
        return res.status(400).json({ message: "Token expired" });

      db.query(
        "UPDATE users SET password=?, reset_token=NULL WHERE id=?",
        [hash, rows[0].id]
      );

      res.json({ message: "Password reset success" });
    }
  );
};

exports.logout = (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.json({ message: "Logged out" });
};

