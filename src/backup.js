const fs = require('fs');
const path = require('path');
const { DB_FILE } = require('./db');

const BACKUP_DIR = path.join(__dirname, '..', 'backups');

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

function createBackup() {
  ensureBackupDir();
  const timestamp = new Date().toISOString().replace(/:/g, '-').replace(/\..+/, '');
  const backupFile = path.join(BACKUP_DIR, `db-${timestamp}.json`);
  fs.copyFileSync(DB_FILE, backupFile);
  return backupFile;
}

function listBackups() {
  ensureBackupDir();
  const files = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith('db-') && f.endsWith('.json'));
  return files.map(f => path.join(BACKUP_DIR, f));
}

function restoreBackup(backupFile) {
  if (!fs.existsSync(backupFile)) {
    throw new Error('Archivo de backup no encontrado: ' + backupFile);
  }
  // Create a backup of current before restore
  const currentBackup = path.join(BACKUP_DIR, `db-before-restore-${Date.now()}.json`);
  if (fs.existsSync(DB_FILE)) {
    fs.copyFileSync(DB_FILE, currentBackup);
  }
  fs.copyFileSync(backupFile, DB_FILE);
  return currentBackup;
}

module.exports = { createBackup, listBackups, restoreBackup, BACKUP_DIR };
