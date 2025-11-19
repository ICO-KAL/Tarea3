// Script de prueba para la base de datos
const seed = require('../bd/seed');
const db = require('../bd/database');

console.log('═══════════════════════════════════════════════════');
console.log('🧪 SCRIPT DE PRUEBA - BASE DE DATOS CRUD');
console.log('═══════════════════════════════════════════════════');

// 1. Inicializar base de datos con datos de ejemplo
console.log('\n📦 PASO 1: Inicializar datos');
seed.inicializarBaseDatos();

// 2. Listar todos los items
console.log('\n📦 PASO 2: Listar todos los items');
seed.listarItems();

// 3. Agregar un nuevo item
console.log('\n📦 PASO 3: Agregar nuevo item');
seed.agregarItem(
  'Webcam Logitech C920',
  'Webcam Full HD 1080p con micrófono incorporado',
  159.99,
  'Accesorios'
);

// 4. Listar items después de agregar
console.log('\n📦 PASO 4: Listar después de agregar');
seed.listarItems();

// 5. Obtener un item específico
console.log('\n📦 PASO 5: Obtener item con ID 3');
const item = db.getById(3);
console.log(JSON.stringify(item, null, 2));

// 6. Actualizar un item
console.log('\n📦 PASO 6: Actualizar item con ID 2');
const itemActualizado = db.update(2, {
  precio: 79.99,
  descripcion: 'Mouse inalámbrico Logitech MX Master 3 - OFERTA'
});
console.log('\n✏️  Item actualizado:');
console.log(JSON.stringify(itemActualizado, null, 2));

// 7. Eliminar un item
console.log('\n📦 PASO 7: Eliminar item con ID 4');
seed.eliminarItem(4);

// 8. Listar items después de eliminar
console.log('\n📦 PASO 8: Listar después de eliminar');
seed.listarItems();

// 9. Obtener estadísticas
console.log('\n📦 PASO 9: Estadísticas de la base de datos');
const stats = db.getStats();
console.log(JSON.stringify(stats, null, 2));

console.log('\n═══════════════════════════════════════════════════');
console.log('✅ PRUEBAS COMPLETADAS');
console.log('═══════════════════════════════════════════════════\n');
