const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function defaultDb() {
  return { _meta: { seq: {} } };
}

function loadDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const db = defaultDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    return db;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = raw.trim().length ? JSON.parse(raw) : defaultDb();
    if (!parsed._meta) parsed._meta = { seq: {} };
    if (!parsed._meta.seq) parsed._meta.seq = {};
    return parsed;
  } catch (e) {
    // If file is corrupted, back it up and start fresh
    const backup = DB_FILE.replace(/\.json$/, `.bak-${Date.now()}.json`);
    try { fs.copyFileSync(DB_FILE, backup); } catch (_) {}
    const db = defaultDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    return db;
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function nextId(db, collection) {
  const current = db._meta.seq[collection] || 0;
  const next = current + 1;
  db._meta.seq[collection] = next;
  return next;
}

function getCollection(db, collection) {
  if (!db[collection]) db[collection] = [];
  return db[collection];
}

module.exports = {
  loadDb,
  saveDb,
  nextId,
  getCollection,
  DB_FILE,
};
