const jwt = require("jsonwebtoken");

module.exports = function auth(req, res, next) {
  // Accept token from either Authorization: Bearer <token> or x-access-token header
  const header = req.headers.authorization || "";
  const alt = req.headers["x-access-token"] || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : (alt || null);

  if (!token) return res.status(401).json({ error: "authorization token missing" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    console.error("[auth] token verification failed:", err && err.message);
    return res.status(401).json({ error: "invalid or expired token" });
  }
};
