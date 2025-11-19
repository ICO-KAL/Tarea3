const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'data.json');

function safeLoad() {
  if (!fs.existsSync(dataFile)) {
    const initial = { items: [], users: [], meta: { nextItemId: 1, nextUserId: 1 } };
    fs.writeFileSync(dataFile, JSON.stringify(initial, null, 2), 'utf8');
  }
  const raw = fs.readFileSync(dataFile, 'utf8');
  return JSON.parse(raw);
}

function save(db) {
  fs.writeFileSync(dataFile, JSON.stringify(db, null, 2), 'utf8');
}

// ITEMS CRUD
function listItems() {
  return safeLoad().items;
}

function getItem(id) {
  const db = safeLoad();
  return db.items.find(i => i.id === Number(id));
}

function createItem(data) {
  const db = safeLoad();
  const now = new Date().toISOString();
  const item = {
    id: db.meta.nextItemId++,
    nombre: data.nombre,
    descripcion: data.descripcion,
    precio: Number(data.precio || 0),
    categoria: data.categoria || 'Sin categoría',
    createdAt: now,
    updatedAt: now
  };
  db.items.push(item);
  save(db);
  return item;
}

function updateItem(id, data) {
  const db = safeLoad();
  const idx = db.items.findIndex(i => i.id === Number(id));
  if (idx === -1) return null;
  db.items[idx] = {
    ...db.items[idx],
    ...data,
    precio: data.precio !== undefined ? Number(data.precio) : db.items[idx].precio,
    id: db.items[idx].id,
    updatedAt: new Date().toISOString()
  };
  save(db);
  return db.items[idx];
}

function deleteItem(id) {
  const db = safeLoad();
  const idx = db.items.findIndex(i => i.id === Number(id));
  if (idx === -1) return false;
  db.items.splice(idx, 1);
  save(db);
  return true;
}

// USERS
function listUsers() { return safeLoad().users; }
function getUserByUsername(username) {
  return safeLoad().users.find(u => u.username === username);
}
function createUser({ username, passwordHash, role = 'user' }) {
  const db = safeLoad();
  if (db.users.find(u => u.username === username)) return null; // already exists
  const user = {
    id: db.meta.nextUserId++,
    username,
    passwordHash,
    role,
    createdAt: new Date().toISOString()
  };
  db.users.push(user);
  save(db);
  return user;
}

function getStats() {
  const db = safeLoad();
  return {
    totalItems: db.items.length,
    totalUsers: db.users.length,
    nextItemId: db.meta.nextItemId,
    nextUserId: db.meta.nextUserId
  };
}

module.exports = {
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  listUsers,
  getUserByUsername,
  createUser,
  getStats
};
