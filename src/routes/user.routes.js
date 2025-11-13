const express = require("express");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

const router = express.Router();

// Public route
router.get("/users", listUsers);

// Protected CRUD routes (admin only)
router.post("/add", auth, isAdmin, createUser);
router.put("/update/:id", auth, isAdmin, updateUser);
router.delete("/delete/:id", auth, isAdmin, deleteUser);

module.exports = router;
