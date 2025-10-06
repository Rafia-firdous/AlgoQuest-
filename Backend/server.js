require('dotenv').config(); // Load .env variables

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const sgMail = require("@sendgrid/mail");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  verified: { type: Boolean, default: false },
  token: String
});

const User = mongoose.model("User", userSchema);

// Setup SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Helper: generate verification token
function generateToken() {
  return Math.random().toString(36).substring(2, 15);
}

// ---------- REGISTER ----------
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.json({ success: false, message: "Please fill all fields" });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "Email already registered" });
    }

    // Create user
    const token = generateToken();
    const newUser = new User({ name, email, password, token });
    await newUser.save();

    console.log("New user created:", newUser);

    // Prepare email
    const msg = {
      to: email,
      from:{
  email: process.env.FROM_EMAIL,
  name: "AlgoQuest"
},
      subject: "Verify your email",
      html: `
        <h2>Hello ${name}</h2>
        <p>Click the link below to verify your email:</p>
        <a href="${process.env.FRONTEND_URL}/verify/${token}">Verify Email</a>
      `
    };

    // Send email
    sgMail.send({ ...msg, mail_settings: { sandbox_mode: { enable: false } } })
      .then(() => console.log("Verification email sent to:", email))
      .catch((emailErr) => console.error("Email sending failed:", emailErr));

    return res.json({
      success: true,
      message: "User registered successfully! Check your inbox for verification email."
    });

  } catch (err) {
    console.error("Registration error:", err);
    return res.json({ success: false, message: "Error registering user" });
  }
});

// ---------- VERIFY ----------
app.get("/verify/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({ token });

    if (!user) {
      return res.send("Invalid verification link!");
    }

    user.verified = true;
    user.token = null;
    await user.save();

    return res.redirect(`${process.env.FRONTEND_URL}/login.html`);
  } catch (err) {
    console.error("Verification error:", err);
    return res.send("❌ Error verifying email.");
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
