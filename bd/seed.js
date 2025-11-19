// Datos iniciales para la base de datos
const db = require('./database');

// Datos de ejemplo
const datosIniciales = [
  {
    nombre: 'Laptop HP Pavilion',
    descripcion: 'Laptop HP Pavilion 15 pulgadas, Intel Core i5, 8GB RAM, 256GB SSD',
    precio: 899.99,
    categoria: 'Tecnología'
  },
  {
    nombre: 'Mouse Logitech',
    descripcion: 'Mouse inalámbrico Logitech MX Master 3, ergonómico',
    precio: 99.99,
    categoria: 'Accesorios'
  },
  {
    nombre: 'Teclado Mecánico',
    descripcion: 'Teclado mecánico RGB, switches azules, retroiluminado',
    precio: 149.99,
    categoria: 'Accesorios'
  },
  {
    nombre: 'Monitor LG 27"',
    descripcion: 'Monitor LG UltraWide 27 pulgadas, 2K, IPS',
    precio: 399.99,
    categoria: 'Tecnología'
  },
  {
    nombre: 'Audífonos Sony',
    descripcion: 'Audífonos Sony WH-1000XM4, cancelación de ruido',
    precio: 349.99,
    categoria: 'Audio'
  }
];

// Función para inicializar la base de datos
function inicializarBaseDatos() {
  console.log('\n🌱 Inicializando base de datos...\n');
  
  // Limpiar base de datos existente
  db.clear();
  
  // Agregar datos iniciales
  datosIniciales.forEach(dato => {
    const itemCreado = db.create(dato);
    console.log(`✅ Creado: ${itemCreado.nombre} (ID: ${itemCreado.id})`);
  });
  
  console.log(`\n✨ Base de datos inicializada con ${datosIniciales.length} items\n`);
  
  return db.getStats();
}

// Función para agregar un item manualmente
function agregarItem(nombre, descripcion, precio = 0, categoria = 'General') {
  const nuevoItem = db.create({
    nombre,
    descripcion,
    precio,
    categoria
  });
  
  console.log(`\n✅ Item agregado exitosamente:`);
  console.log(JSON.stringify(nuevoItem, null, 2));
  
  return nuevoItem;
}

// Función para eliminar un item por ID
function eliminarItem(id) {
  const item = db.getById(id);
  
  if (!item) {
    console.log(`\n❌ Item con ID ${id} no encontrado`);
    return false;
  }
  
  const eliminado = db.remove(id);
  
  if (eliminado) {
    console.log(`\n🗑️  Item eliminado exitosamente:`);
    console.log(`   ID: ${id}`);
    console.log(`   Nombre: ${item.nombre}`);
  }
  
  return eliminado;
}

// Función para listar todos los items
function listarItems() {
  const items = db.getAll();
  
  console.log('\n📋 Items en la base de datos:\n');
  
  if (items.length === 0) {
    console.log('   (vacío)');
  } else {
    items.forEach(item => {
      console.log(`   [${item.id}] ${item.nombre} - $${item.precio} (${item.categoria})`);
    });
  }
  
  console.log(`\n   Total: ${items.length} items\n`);
  
  return items;
}

// Función para limpiar la base de datos
function limpiarBaseDatos() {
  db.clear();
  console.log('\n🧹 Base de datos limpiada\n');
}

module.exports = {
  inicializarBaseDatos,
  agregarItem,
  eliminarItem,
  listarItems,
  limpiarBaseDatos,
  datosIniciales
};
