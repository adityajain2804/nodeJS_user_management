const User = require("../models/user.model");
const { signToken } = require("../token/token");
const { sendPasswordResetEmail } = require("../utils/sendmail");
const bcrypt = require("bcryptjs");

// POST /auth/register
async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, password required" });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: "email already exists" });

    const user = await User.create({ name, email, password });
    const token = signToken(user);

    res.status(201).json({
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (err) {
    console.error("REGISTER_ERROR:", err.message);
    return res.status(500).json({ error: "internal server error" });
  }
}

// POST /auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password required" });
    }

    console.log(`[LOGIN] Attempt for email: ${email}`);
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      console.log(`[LOGIN] User not found: ${email}`);
      return res.status(401).json({ error: "invalid credentials" });
    }

    console.log(`[LOGIN] User found, checking password...`);
    const ok = await user.matchPassword(password);
    console.log(`[LOGIN] Password match result: ${ok}`);
    
    if (!ok) {
      console.log(`[LOGIN] Password mismatch for: ${email}`);
      return res.status(401).json({ error: "invalid credentials" });
    }

    const token = signToken(user);
    console.log(`[LOGIN] Login successful for: ${email}`);

    res.json({
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (err) {
    console.error("LOGIN_ERROR:", err.message);
    return res.status(500).json({ error: "internal server error" });
  }
}


// POST /api/auth/forgot-password
async function forgotPassword(req, res) {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "User not found with this email" });
    }

    // Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Hash the reset code
    const salt = await bcrypt.genSalt(10);
    const hashedCode = await bcrypt.hash(resetCode, salt);
    
    // Set expiry to 15 minutes from now
    const expiryTime = new Date(Date.now() + 15 * 60 * 1000);
    
    // Save to database
    user.resetCode = hashedCode;
    user.resetCodeExpiry = expiryTime;
    await user.save();

    // Send email
    const emailResult = await sendPasswordResetEmail(email, resetCode);
    
    if (!emailResult.success) {
      return res.status(500).json({ error: "Failed to send reset email" });
    }

    res.json({
      message: "Password reset code sent to your email",
      previewUrl: emailResult.previewUrl // For development testing
    });
  } catch (err) {
    console.error("FORGOT_PASSWORD_ERROR:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// POST /api/auth/reset-password
async function resetPassword(req, res) {
  try {
    const { email, code, newPassword } = req.body || {};
    
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: "Email, code, and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ email }).select("+password +resetCode +resetCodeExpiry");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.resetCode || !user.resetCodeExpiry) {
      return res.status(400).json({ error: "No reset code found. Please request a new one" });
    }

    // Check if code expired
    if (new Date() > user.resetCodeExpiry) {
      user.resetCode = null;
      user.resetCodeExpiry = null;
      await user.save();
      return res.status(400).json({ error: "Reset code has expired. Please request a new one" });
    }

    // Verify the code
    const isValidCode = await bcrypt.compare(code, user.resetCode);
    if (!isValidCode) {
      return res.status(400).json({ error: "Invalid reset code" });
    }

    // Update password
    user.password = newPassword;
    user.resetCode = null;
    user.resetCodeExpiry = null;
    
    console.log(`[RESET] Saving new password for user: ${email}`);
    await user.save();
    console.log(`[RESET] Password saved successfully for: ${email}`);

    res.json({ message: "Password reset successful. You can now login with your new password" });
  } catch (err) {
    console.error("RESET_PASSWORD_ERROR:", err.message);
    console.error("RESET_PASSWORD_STACK:", err.stack);
    return res.status(500).json({ error: "Internal server error" });
  }
}

module.exports = { register, login, forgotPassword, resetPassword };
