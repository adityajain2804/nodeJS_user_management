const User = require("../models/user.model");

// GET /users
async function listUsers(req, res) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "internal server error" });
  }
}

// POST /add
async function createUser(req, res) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: "name and email are required" });

    const user = await User.create({ name, email, password, role });
    res.status(201).json(user);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "email already exists" });
    res.status(500).json({ error: "internal server error" });
  }
}

// PUT /update/:id
async function updateUser(req, res) {
  try {
    const id = req.params.id;
    const updated = await User.findByIdAndUpdate(id, req.body || {}, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "user not found" });
    res.json(updated);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: "email already exists" });
    res.status(500).json({ error: "internal server error" });
  }
}

// DELETE /delete/:id
async function deleteUser(req, res) {
  try {
    const id = req.params.id;
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "user not found" });
    res.json({ message: "user deleted" });
  } catch (err) {
    res.status(500).json({ error: "internal server error" });
  }
}

module.exports = { listUsers, createUser, updateUser, deleteUser };
