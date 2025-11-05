const store = require("./store");

// GET /users
function listUsers(req, res) {
  res.json(store.getAll());
}

// POST /users
function createUser(req, res) {
  const { name, email } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  const created = store.add({ name, email });
  res.status(201).json(created);
}

// PUT /users/:id   (full update)  — you can also accept PATCH the same way
function updateUser(req, res) {
  const id = Number(req.params.id);
  const updated = store.update(id, req.body || {});
  if (!updated) return res.status(404).json({ error: "user not found" });
  res.json(updated);
}

// DELETE /users/:id
function deleteUser(req, res) {
  const id = Number(req.params.id);
  const ok = store.remove(id);
  if (!ok) return res.status(404).json({ error: "user not found" });
  res.json({ message: "user deleted" });
}

module.exports = { listUsers, createUser, updateUser, deleteUser };
