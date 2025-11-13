const User = require("../models/user.model");
const { signToken } = require("../token/token");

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

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(401).json({ error: "invalid credentials" });

    const ok = await user.matchPassword(password);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });

    const token = signToken(user);

    res.json({
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (err) {
    console.error("LOGIN_ERROR:", err.message);
    return res.status(500).json({ error: "internal server error" });
  }
}

module.exports = { register, login };
