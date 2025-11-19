const path = require('path');
const fs = require('fs');

const dataPath = path.join(__dirname, '..', '..', 'bd', 'data.json');

if (!fs.existsSync(dataPath)) {
  console.error('No existe bd/data.json');
  process.exit(1);
}

const raw = fs.readFileSync(dataPath, 'utf8');
const db = JSON.parse(raw);

console.log('\n===== ITEMS =====');
if (db.items.length === 0) {
  console.log('(sin items)');
} else {
  db.items.forEach(i => {
    console.log(`[${i.id}] ${i.nombre} - $${i.precio} (${i.categoria})`);
  });
}

console.log('\n===== USERS =====');
if ((db.users || []).length === 0) {
  console.log('(sin usuarios)');
} else {
  db.users.forEach(u => {
    console.log(`[${u.id}] ${u.username} - role: ${u.role}`);
  });
}

console.log('\nJSON completo:\n');
console.log(JSON.stringify(db, null, 2));
