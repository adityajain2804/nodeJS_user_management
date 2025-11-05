const express = require("express");
const {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("./controller");

const router = express.Router();

// RESTful routes
router.get("/users", listUsers);         // GET    /users
router.post("/add", createUser);       // POST   /users
router.put("/update/:id", updateUser);     // PUT    /users/1
// (optional) also allow PATCH
router.delete("/delete/:id", deleteUser);  // DELETE /users/1

module.exports = router;
