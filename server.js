const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const statsRoutes = require("./src/routes/stats.routes");
const connectDB = require("./src/database/db");
const User = require("./src/models/user.model");
const requestRoutes = require("./src/routes/request.routes");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", statsRoutes);
app.use("/api", requestRoutes);

// Serve index.html for root path
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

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