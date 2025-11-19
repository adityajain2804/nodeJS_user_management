const express = require("express");
const { register, login, forgotPassword, resetPassword } = require("../controllers/auth.controller");

const router = express.Router();

// Auth routes
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/forgot-password", forgotPassword);
router.post("/auth/reset-password", resetPassword);

module.exports = router;
