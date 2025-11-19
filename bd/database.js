// Base de datos en memoria
// Persistencia en archivos JSON para items
const fs = require('fs');
const path = require('path');

const itemsPath = path.join(__dirname, '..', 'data', 'items.json');
const usersPath = path.join(__dirname, '..', 'data', 'users.json');

// Utilidad para leer JSON
function readJson(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

// Utilidad para escribir JSON (formateado)
function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Inicializar si no existen
function ensureFiles() {
  if (!fs.existsSync(itemsPath)) {
    writeJson(itemsPath, { nextId: 1, items: [] });
  }
  if (!fs.existsSync(usersPath)) {
    writeJson(usersPath, { nextUserId: 1, users: [] });
  }
}
ensureFiles();

// CRUD Items
function create(data) {
  const store = readJson(itemsPath);
  const newItem = {
    id: store.nextId++,
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.items.push(newItem);
  writeJson(itemsPath, store);
  return newItem;
}

function getAll() {
  const store = readJson(itemsPath);
  return store.items;
}

function getById(id) {
  const store = readJson(itemsPath);
  return store.items.find(i => i.id === parseInt(id));
}

function update(id, data) {
  const store = readJson(itemsPath);
  const idx = store.items.findIndex(i => i.id === parseInt(id));
  if (idx === -1) return null;
  store.items[idx] = {
    ...store.items[idx],
    ...data,
    id: parseInt(id),
    updatedAt: new Date().toISOString()
  };
  writeJson(itemsPath, store);
  return store.items[idx];
}

function remove(id) {
  const store = readJson(itemsPath);
  const idx = store.items.findIndex(i => i.id === parseInt(id));
  if (idx === -1) return false;
  store.items.splice(idx, 1);
  writeJson(itemsPath, store);
  return true;
}

function clear() {
  writeJson(itemsPath, { nextId: 1, items: [] });
}

function getStats() {
  const store = readJson(itemsPath);
  return { totalItems: store.items.length, nextId: store.nextId };
}

// Usuarios (registro y autenticación)
function createUser(userData) {
  const store = readJson(usersPath);
  const newUser = {
    id: store.nextUserId++,
    ...userData,
    createdAt: new Date().toISOString()
  };
  store.users.push(newUser);
  writeJson(usersPath, store);
  return newUser;
}

function findUserByUsername(username) {
  const store = readJson(usersPath);
  return store.users.find(u => u.username.toLowerCase() === username.toLowerCase());
}

module.exports = {
  // Items
  create,
  getAll,
  getById,
  update,
  remove,
  clear,
  getStats,
  // Users
  createUser,
  findUserByUsername
};
