// Simple auto-increment id and in-memory list
let nextId = 1;
let users = []; // { id, name, email }

function getAll() {
  return users;
}

function add(user) {
  const newUser = { id: nextId++, ...user };
  users.push(newUser);
  return newUser;
}

function remove(id) {
  const before = users.length;
  users = users.filter(u => u.id !== id);
  return users.length < before; // true if deleted
}

function update(id, payload) {
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...payload };
  return users[idx];
}

module.exports = { getAll, add, remove, update };
