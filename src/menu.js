const readline = require('readline');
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
    return { collections: { items: { fields: [
      { name: 'nombre', type: 'string', required: true },
      { name: 'descripcion', type: 'string', required: false },
    ] } } };
  }
}

function getValidator(collectionName, schema) {
  const colSchema = schema.collections?.[collectionName];
  return colSchema ? new Validator(collectionName, colSchema) : null;
}

function prompt(question, rl) {
  return new Promise(resolve => rl.question(question, answer => resolve(answer)));
}

async function runMenu(startCollection = 'items') {
  const schema = loadSchema();
  const collections = Object.keys(schema.collections || { items: {} });
  let current = collections.includes(startCollection) ? startCollection : collections[0];
  let exit = false;

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('Sistema de Gestión (JSON)');
  console.log('--------------------------------');

  while (!exit) {
    const validator = getValidator(current, schema);
    const storage = new Storage(current, validator);
    console.log(`\nColección actual: ${current}`);
    console.log('1) Listar registros');
    console.log('2) Agregar registro');
    console.log('3) Buscar (simple)');
    console.log('4) Actualizar');
    console.log('5) Eliminar');
    console.log('6) Cambiar de colección');
    console.log('7) Exportar a CSV');
    console.log('8) Importar desde CSV');
    console.log('9) Backup / Restore');
    console.log('10) Ver historial');
    console.log('0) Salir');
    const choice = await prompt('Seleccione una opción: ', rl);

    switch (choice.trim()) {
      case '1': {
        const rows = storage.list();
        if (!rows.length) console.log('No hay registros.');
        else rows.forEach(r => console.log(r));
        break;
      }
      case '2': {
        const fields = (schema.collections?.[current]?.fields) || [];
        const data = {};
        for (const f of fields) {
          const val = await prompt(`Ingrese ${f.name}${f.required ? ' (*)' : ''} [${f.type}]: `, rl);
          if (!val && f.required) { console.log('Campo requerido. Operación cancelada.'); break; }
          if (!val && !f.required) continue;
          if (f.type === 'number') data[f.name] = Number(val);
          else if (f.type === 'boolean') data[f.name] = val.toLowerCase() === 'true' || val === '1';
          else data[f.name] = val;
        }
        if (Object.keys(data).length) {
          try {
            const added = storage.add(data);
            console.log('Agregado:', added);
          } catch (e) {
            console.error('Error al agregar:', e.message);
          }
        }
        break;
      }
      case '3': {
        const field = await prompt('Campo a buscar: ', rl);
        const value = await prompt('Valor a contener: ', rl);
        const results = storage.search(field, value);
        if (!results.length) console.log('Sin coincidencias.');
        else results.forEach(r => console.log(r));
        break;
      }
      case '4': {
        const id = await prompt('ID a actualizar: ', rl);
        if (!id) { console.log('ID requerido.'); break; }
        const fields = (schema.collections?.[current]?.fields) || [];
        const partial = {};
        for (const f of fields) {
          const val = await prompt(`Nuevo ${f.name} (vacío mantiene) [${f.type}]: `, rl);
          if (!val) continue;
          if (f.type === 'number') partial[f.name] = Number(val);
          else if (f.type === 'boolean') partial[f.name] = val.toLowerCase() === 'true' || val === '1';
          else partial[f.name] = val;
        }
        if (!Object.keys(partial).length) { console.log('Nada para actualizar.'); break; }
        try {
          const updated = storage.update(id, partial);
          console.log(updated ? 'Actualizado:' : 'No encontrado.', updated || '');
        } catch (e) {
          console.error('Error al actualizar:', e.message);
        }
        break;
      }
      case '5': {
        const id = await prompt('ID a eliminar: ', rl);
        if (!id) { console.log('ID requerido.'); break; }
        const ok = storage.remove(id);
        console.log(ok ? 'Eliminado.' : 'No encontrado.');
        break;
      }
      case '6': {
        console.log('Colecciones disponibles:', collections.join(', '));
        const target = await prompt('Nueva colección: ', rl);
        if (collections.includes(target)) current = target; else console.log('Colección inválida.');
        break;
      }
      case '7': {
        const out = await prompt('Archivo de salida (.csv): ', rl);
        if (!out) { console.log('Archivo requerido.'); break; }
        const rows = storage.list();
        try {
          exportToCSV(out, rows);
          console.log(`Exportados ${rows.length} registros a ${out}`);
        } catch (e) {
          console.error('Error al exportar:', e.message);
        }
        break;
      }
      case '8': {
        const inp = await prompt('Archivo de entrada (.csv): ', rl);
        if (!inp) { console.log('Archivo requerido.'); break; }
        try {
          const rows = importFromCSV(inp);
          let added = 0;
          for (const row of rows) {
            delete row.id; delete row.createdAt; delete row.updatedAt;
            try { storage.add(row); added++; } catch (e) { console.warn('Fila omitida:', e.message); }
          }
          console.log(`Importados ${added}/${rows.length} registros`);
        } catch (e) {
          console.error('Error al importar:', e.message);
        }
        break;
      }
      case '9': {
        console.log('1) Crear backup  2) Listar backups  3) Restaurar backup');
        const sub = await prompt('Subopción: ', rl);
        if (sub === '1') {
          try {
            const bf = createBackup();
            console.log('Backup creado:', bf);
          } catch (e) {
            console.error('Error:', e.message);
          }
        } else if (sub === '2') {
          const bks = listBackups();
          if (!bks.length) console.log('No hay backups.');
          else bks.forEach(b => console.log(b));
        } else if (sub === '3') {
          const bf = await prompt('Ruta del backup a restaurar: ', rl);
          if (!bf) { console.log('Archivo requerido.'); break; }
          try {
            const prev = restoreBackup(bf);
            console.log('Restaurado desde:', bf);
            console.log('Backup del anterior:', prev);
          } catch (e) {
            console.error('Error:', e.message);
          }
        } else {
          console.log('Subopción inválida.');
        }
        break;
      }
      case '10': {
        const lim = await prompt('Límite de entradas (vacío = todas): ', rl);
        const db = loadDb();
        const hist = db._history || [];
        const limit = lim ? Number(lim) : hist.length;
        const slice = hist.slice(-limit);
        if (!slice.length) console.log('No hay historial.');
        else slice.forEach(h => console.log(h));
        break;
      }
      case '0':
        exit = true;
        break;
      default:
        console.log('Opción inválida.');
    }
  }

  rl.close();
  console.log('Hasta luego.');
}

module.exports = { runMenu };
