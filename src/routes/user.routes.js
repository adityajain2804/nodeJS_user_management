const express = require("express");
const User = require("../models/user.model");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

const router = express.Router();

// Get current user info
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Public route
router.get("/users", listUsers);

// Protected CRUD routes (admin only)
router.post("/add", auth, isAdmin, createUser);
router.put("/update/:id", auth, isAdmin, updateUser);
router.delete("/delete/:id", auth, isAdmin, deleteUser);

module.exports = router;
