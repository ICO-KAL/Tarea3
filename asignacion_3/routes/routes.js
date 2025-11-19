const express = require('express');
const router = express.Router();
const controller = require('../controllers/controller');
const { authRequired } = require('../middleware/auth');

// Documentación de la API
router.get('/docs', (req, res) => {
  res.json({
    title: 'API CRUD - Documentación',
    version: '1.0.0',
    endpoints: [
      {
        method: 'GET',
        path: '/api/items',
        description: 'Obtener todos los items',
        queryParams: {
          search: 'Término de búsqueda (opcional)',
          sortBy: 'Campo para ordenar (opcional)',
          order: 'asc o desc (opcional)',
          page: 'Número de página (opcional)',
          limit: 'Items por página (opcional)'
        }
      },
      {
        method: 'GET',
        path: '/api/items/:id',
        description: 'Obtener un item por ID'
      },
      {
        method: 'POST',
        path: '/api/items',
        description: 'Crear un nuevo item',
        body: {
          nombre: 'string (requerido)',
          descripcion: 'string (requerido)',
          precio: 'number (opcional)',
          categoria: 'string (opcional)'
        }
      },
      {
        method: 'PUT',
        path: '/api/items/:id',
        description: 'Actualizar un item existente',
        body: {
          nombre: 'string (opcional)',
          descripcion: 'string (opcional)',
          precio: 'number (opcional)',
          categoria: 'string (opcional)'
        }
      },
      {
        method: 'DELETE',
        path: '/api/items/:id',
        description: 'Eliminar un item'
      },
      {
        method: 'GET',
        path: '/api/stats',
        description: 'Obtener estadísticas de la base de datos'
      }
    ]
  });
});

// Rutas CRUD
router.get('/items', controller.getAllItems);
router.get('/items/:id', controller.getItemById);
// Protegemos operaciones de escritura con JWT
router.post('/items', authRequired, controller.createItem);
router.put('/items/:id', authRequired, controller.updateItem);
router.delete('/items/:id', authRequired, controller.deleteItem);

// Ruta adicional para estadísticas
router.get('/stats', controller.getStats);

module.exports = router;
