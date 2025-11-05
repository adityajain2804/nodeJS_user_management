const express = require("express");
const cors = require("cors");
const usersRouter = require("./route");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Welcome to user management API" });
});

// Attach all /users routes
app.use("/", usersRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
