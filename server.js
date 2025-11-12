const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const usersRouter = require("./route");
const connectDB = require("./db");
const User = require("./user.model");


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.json({ message: "Welcome to user management API" });
});

// Attach all /users routes
app.use("/", usersRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

async function createAdminIfNotExists() {
  const adminEmail = "admin@system.com";

  const admin = await User.findOne({ email: adminEmail });

  if (!admin) {
    await User.create({
      name: "Admin",
      email: adminEmail,
      password: "admin123",   // will be hashed automatically
      role: "admin"
    });
    console.log("✅ Admin created: admin@system.com / admin123");
  } else {
    console.log("✅ Admin already exists");
  }
}

createAdminIfNotExists();