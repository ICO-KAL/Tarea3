const { runMenu } = require('./menu');
const { Storage } = require('./storage');
const { Validator } = require('./validator');
const { exportToCSV, importFromCSV } = require('./csv');
const { createBackup, listBackups, restoreBackup } = require('./backup');
const { loadDb } = require('./db');
const fs = require('fs');
const path = require('path');

const SCHEMA_FILE = path.join(__dirname, '..', 'config', 'schema.json');

function loadSchema() {
  try {
    const raw = fs.readFileSync(SCHEMA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return { collections: {} };
  }
}

function getValidator(collectionName) {
  const schema = loadSchema();
  const colSchema = schema.collections?.[collectionName];
  return colSchema ? new Validator(collectionName, colSchema) : null;
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) { args[key] = true; continue; }
      // Aggregate JSON if starts with '{' and not ends with '}' or braces unbalanced
      if (next.startsWith('{')) {
        let collected = next;
        let openBraces = (next.match(/[{]/g) || []).length;
        let closeBraces = (next.match(/[}]/g) || []).length;
        let j = i + 2;
        while (openBraces !== closeBraces && j < argv.length) {
          collected += ' ' + argv[j];
            openBraces += (argv[j].match(/[{]/g) || []).length;
            closeBraces += (argv[j].match(/[}]/g) || []).length;
          j++;
        }
        args[key] = collected;
        i = j - 1;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function printHelp() {
  console.log('Uso:');
  console.log('  node src/index.js                 # modo interactivo');
  console.log('  node src/index.js <comando> [opciones]');
  console.log('');
  console.log('Comandos CRUD:');
  console.log('  list --collection <nombre>');
  console.log('  add --collection <nombre> --data "{...}"');
  console.log('  get --collection <nombre> --id <n>');
  console.log('  update --collection <nombre> --id <n> --data "{...}"');
  console.log('  remove --collection <nombre> --id <n>');
  console.log('');
  console.log('Busqueda:');
  console.log('  search --collection <nombre> --field <campo> --value <valor>');
  console.log('  asearch --collection <nombre> --field <campo> --operator <op> --value <valor>');
  console.log('    operadores: =, !=, >, <, >=, <=, contains');
  console.log('  find --collection <nombre> --criteria "[{...}]"');
  console.log('    criteria: [{"field":"edad","operator":">","value":18}]');
  console.log('');
  console.log('CSV:');
  console.log('  export --collection <nombre> --out <archivo.csv>');
  console.log('  import --collection <nombre> --in <archivo.csv>');
  console.log('');
  console.log('Backup:');
  console.log('  backup');
  console.log('  list-backups');
  console.log('  restore --backup <archivo>');
  console.log('');
  console.log('Historial:');
  console.log('  history [--limit <n>]');
  console.log('');
  console.log('Informacion:');
  console.log('  crud --collection <nombre>    # Estadisticas CRUD de la coleccion');
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || args.h) { printHelp(); return; }

  if (!args._.length) {
    await runMenu('items');
    return;
  }

  const cmd = args._[0];
  const col = args.collection || args.c || 'items';
  const validator = getValidator(col);
  const store = new Storage(col, validator);
  try {
    switch (cmd) {
      case 'list': {
        const rows = store.list();
        console.log(JSON.stringify(rows, null, 2));
        break;
      }
      case 'add': {
        if (!args.data) throw new Error('Falta --data con objeto JSON');
        const raw = args.data;
        const cleaned = raw.startsWith('{\\"') ? raw.replace(/\\"/g, '"') : raw;
        const obj = JSON.parse(cleaned);
        const added = store.add(obj);
        console.log(JSON.stringify(added, null, 2));
        break;
      }
      case 'get': {
        const id = args.id; if (!id) throw new Error('Falta --id');
        const rec = store.get(id);
        if (!rec) { console.error('No encontrado'); process.exitCode = 1; }
        else console.log(JSON.stringify(rec, null, 2));
        break;
      }
      case 'update': {
        const id = args.id; if (!id) throw new Error('Falta --id');
        if (!args.data) throw new Error('Falta --data con objeto JSON');
        const raw = args.data;
        const cleaned = raw.startsWith('{\\"') ? raw.replace(/\\"/g, '"') : raw;
        const partial = JSON.parse(cleaned);
        const updated = store.update(id, partial);
        if (!updated) { console.error('No encontrado'); process.exitCode = 1; }
        else console.log(JSON.stringify(updated, null, 2));
        break;
      }
      case 'remove': {
        const id = args.id; if (!id) throw new Error('Falta --id');
        const ok = store.remove(id);
        console.log(ok ? 'true' : 'false');
        if (!ok) process.exitCode = 1;
        break;
      }
      case 'search': {
        const field = args.field || args.f; if (!field) throw new Error('Falta --field');
        const value = args.value || args.v; if (!value) throw new Error('Falta --value');
        const results = store.search(field, value);
        console.log(JSON.stringify(results, null, 2));
        break;
      }
      case 'asearch': {
        const field = args.field || args.f; if (!field) throw new Error('Falta --field');
        const op = args.operator || args.op; if (!op) throw new Error('Falta --operator');
        let value = args.value || args.v; if (value === undefined) throw new Error('Falta --value');
        if (!isNaN(value)) value = Number(value);
        if (value === 'true') value = true;
        if (value === 'false') value = false;
        const results = store.advancedSearch(field, op, value);
        console.log(JSON.stringify(results, null, 2));
        break;
      }
      case 'find': {
        if (!args.criteria) throw new Error('Falta --criteria con array JSON');
        const raw = args.criteria;
        const cleaned = raw.startsWith('[{\\"') ? raw.replace(/\\"/g, '"') : raw;
        const criteria = JSON.parse(cleaned);
        if (!Array.isArray(criteria)) throw new Error('criteria debe ser array');
        for (const c of criteria) {
          if (typeof c.value === 'string') {
            if (!isNaN(c.value)) c.value = Number(c.value);
            else if (c.value === 'true') c.value = true;
            else if (c.value === 'false') c.value = false;
          }
        }
        const results = store.multiSearch(criteria);
        console.log(JSON.stringify(results, null, 2));
        break;
      }
      case 'export': {
        const out = args.out || args.o; if (!out) throw new Error('Falta --out <archivo.csv>');
        const rows = store.list();
        exportToCSV(out, rows);
        console.log(`Exportado ${rows.length} registros a ${out}`);
        break;
      }
      case 'import': {
        const inp = args.in || args.i; if (!inp) throw new Error('Falta --in <archivo.csv>');
        const rows = importFromCSV(inp);
        let added = 0;
        for (const row of rows) {
          delete row.id; delete row.createdAt; delete row.updatedAt;
          try { store.add(row); added++; } catch (e) { console.warn('Fila omitida:', e.message); }
        }
        console.log(`Importados ${added}/${rows.length} registros desde ${inp}`);
        break;
      }
      case 'backup': {
        const backupFile = createBackup();
        console.log('Backup creado:', backupFile);
        break;
      }
      case 'list-backups': {
        const backups = listBackups();
        console.log(JSON.stringify(backups, null, 2));
        break;
      }
      case 'restore': {
        const backup = args.backup; if (!backup) throw new Error('Falta --backup <archivo>');
        const prev = restoreBackup(backup);
        console.log('DB restaurada desde:', backup);
        console.log('Backup del estado anterior:', prev);
        break;
      }
      case 'history': {
        const db = loadDb();
        const hist = db._history || [];
        const limit = args.limit ? Number(args.limit) : hist.length;
        console.log(JSON.stringify(hist.slice(-limit), null, 2));
        break;
      }
      case 'crud': {
        const stats = store.getCrudStats();
        console.log(JSON.stringify(stats, null, 2));
        break;
      }
      default:
        printHelp();
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exitCode = 1;
  }
}

main();
