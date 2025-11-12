const express = require("express");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("./controller");
const { register, login } = require("./auth.controller");
const auth = require("./auth"); // middleware
const isAdmin = require("./isAdmin");

const router = express.Router();

// Auth routes
router.post("/auth/register", register);
router.post("/auth/login", login);

// Public (agar chaho to isse bhi protected bana sakte ho)
router.get("/users", listUsers);

// Protected CRUD
router.post("/add", auth,isAdmin, createUser);
router.put("/update/:id", auth,isAdmin, updateUser);
router.delete("/delete/:id", auth,isAdmin, deleteUser);

module.exports = router;
