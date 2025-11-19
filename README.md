# Asignación 3 - API CRUD con Node.js

API RESTful con sistema CRUD completo desarrollada con Node.js y Express.

## 📁 Estructura del Proyecto

```
Tarea3/
├── asignacion_3/          # Aplicación principal
│   ├── controllers/       # Controladores de la API
│   │   └── controller.js
│   ├── routes/           # Definición de rutas
│   │   └── routes.js
│   ├── server.js         # Servidor Express
│   ├── package.json      # Dependencias del proyecto
│   └── .gitignore
│
└── bd/                   # Módulo de base de datos
    ├── database.js       # Funciones CRUD
    ├── validators.js     # Validadores de datos
    └── helpers.js        # Funciones auxiliares
```

## 🚀 Instalación

1. Navegar a la carpeta del proyecto:
```bash
cd asignacion_3
```

2. Instalar dependencias:
```bash
npm install
```

## ▶️ Ejecución

### Modo normal:
```bash
npm start
```

### Modo desarrollo (con nodemon):
```bash
npm run dev
```

El servidor se iniciará en `http://localhost:3000`

## 📚 Endpoints de la API

### Documentación
- `GET /api/docs` - Documentación completa de la API

### CRUD de Items

#### Crear un item
```http
POST /api/items
Content-Type: application/json

{
  "nombre": "Producto 1",
  "descripcion": "Descripción del producto",
  "precio": 99.99,
  "categoria": "Electrónica"
}
```

#### Obtener todos los items
```http
GET /api/items
```

**Parámetros opcionales:**
- `search` - Buscar por nombre, descripción o categoría
- `sortBy` - Ordenar por campo (id, nombre, precio, etc.)
- `order` - Orden ascendente (asc) o descendente (desc)
- `page` - Número de página
- `limit` - Items por página

**Ejemplo:**
```http
GET /api/items?search=producto&sortBy=precio&order=desc&page=1&limit=10
```

#### Obtener un item por ID
```http
GET /api/items/:id
```

#### Actualizar un item
```http
PUT /api/items/:id
Content-Type: application/json

{
  "nombre": "Producto actualizado",
  "precio": 149.99
}
```

#### Eliminar un item
```http
DELETE /api/items/:id
```

#### Obtener estadísticas
```http
GET /api/stats
```

## 📋 Ejemplos de Uso

### Crear un item:
```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Laptop","descripcion":"Laptop HP 15 pulgadas","precio":899.99,"categoria":"Tecnología"}'
```

### Obtener todos los items:
```bash
curl http://localhost:3000/api/items
```

### Obtener un item específico:
```bash
curl http://localhost:3000/api/items/1
```

### Actualizar un item:
```bash
curl -X PUT http://localhost:3000/api/items/1 \
  -H "Content-Type: application/json" \
  -d '{"precio":799.99}'
```

### Eliminar un item:
```bash
curl -X DELETE http://localhost:3000/api/items/1
```

## 🗄️ Base de Datos

La carpeta `bd/` contiene todos los módulos relacionados con la gestión de datos:

### database.js
Funciones principales del CRUD:
- `create(data)` - Crear nuevo registro
- `getAll()` - Obtener todos los registros
- `getById(id)` - Obtener por ID
- `update(id, data)` - Actualizar registro
- `remove(id)` - Eliminar registro
- `clear()` - Limpiar base de datos
- `getStats()` - Obtener estadísticas

### validators.js
Validadores de datos:
- `validateRequiredFields()` - Validar campos requeridos
- `validateId()` - Validar ID
- `validateEmail()` - Validar formato de email
- `validateLength()` - Validar longitud de texto
- `validateNumber()` - Validar números

### helpers.js
Funciones auxiliares:
- `filterItems()` - Filtrar items
- `sortItems()` - Ordenar items
- `paginateItems()` - Paginar resultados
- `searchItems()` - Buscar en múltiples campos
- `successResponse()` - Formatear respuesta exitosa
- `errorResponse()` - Formatear respuesta de error

## 🛠️ Tecnologías Utilizadas

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **body-parser** - Parseo de peticiones
- **cors** - Manejo de CORS
- **nodemon** - Desarrollo (opcional)

## 📝 Notas

- La base de datos es en memoria, los datos se pierden al reiniciar el servidor
- Todos los items incluyen campos automáticos: `id`, `createdAt`, `updatedAt`
- Las respuestas siguen un formato estándar con `success`, `message` y `data`
- Manejo completo de errores con códigos HTTP apropiados

## 👤 Autor

Desarrollado para la Asignación 3 del Módulo 5
