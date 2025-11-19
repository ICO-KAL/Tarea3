const store = require('../../bd/jsonStore');
const validators = require('../../bd/validators');
const helpers = require('../../bd/helpers');

// CREATE - Crear un nuevo item
const createItem = (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria } = req.body;
    
    // Validar campos requeridos
    const validation = validators.validateRequiredFields(
      req.body,
      ['nombre', 'descripcion']
    );
    
    if (!validation.isValid) {
      return res.status(400).json(
        helpers.errorResponse(
          `Campos requeridos faltantes: ${validation.missingFields.join(', ')}`,
          400
        )
      );
    }
    
    // Validar longitud del nombre
    if (!validators.validateLength(nombre, 3, 100)) {
      return res.status(400).json(
        helpers.errorResponse('El nombre debe tener entre 3 y 100 caracteres', 400)
      );
    }
    
    // Validar precio si está presente
    if (precio !== undefined && !validators.validateNumber(precio)) {
      return res.status(400).json(
        helpers.errorResponse('El precio debe ser un número válido', 400)
      );
    }
    
    // Crear el item
    const newItem = store.createItem({
      nombre,
      descripcion,
      precio: precio || 0,
      categoria: categoria || 'Sin categoría'
    });
    
    res.status(201).json(
      helpers.successResponse(newItem, 'Item creado exitosamente')
    );
  } catch (error) {
    console.error('Error en createItem:', error);
    res.status(500).json(
      helpers.errorResponse('Error al crear el item', 500)
    );
  }
};

// READ - Obtener todos los items
const getAllItems = (req, res) => {
  try {
    const { search, sortBy, order, page, limit } = req.query;
    
    let items = store.listItems();
    
    // Buscar si hay término de búsqueda
    if (search) {
      items = helpers.searchItems(items, search, ['nombre', 'descripcion', 'categoria']);
    }
    
    // Ordenar si se especifica
    if (sortBy) {
      items = helpers.sortItems(items, sortBy, order || 'asc');
    }
    
    // Paginar si se especifica
    if (page && limit) {
      const paginatedResult = helpers.paginateItems(
        items,
        parseInt(page),
        parseInt(limit)
      );
      return res.json(helpers.successResponse(paginatedResult));
    }
    
    res.json(
      helpers.successResponse({
        items,
        total: items.length
      })
    );
  } catch (error) {
    console.error('Error en getAllItems:', error);
    res.status(500).json(
      helpers.errorResponse('Error al obtener los items', 500)
    );
  }
};

// READ - Obtener un item por ID
const getItemById = (req, res) => {
  try {
    const { id } = req.params;
    
    // Validar ID
    if (!validators.validateId(id)) {
      return res.status(400).json(
        helpers.errorResponse('ID inválido', 400)
      );
    }
    
    const item = store.getItem(id);
    
    if (!item) {
      return res.status(404).json(
        helpers.errorResponse('Item no encontrado', 404)
      );
    }
    
    res.json(
      helpers.successResponse(item)
    );
  } catch (error) {
    console.error('Error en getItemById:', error);
    res.status(500).json(
      helpers.errorResponse('Error al obtener el item', 500)
    );
  }
};

// UPDATE - Actualizar un item
const updateItem = (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, categoria } = req.body;
    
    // Validar ID
    if (!validators.validateId(id)) {
      return res.status(400).json(
        helpers.errorResponse('ID inválido', 400)
      );
    }
    
    // Verificar que el item existe
    const existingItem = store.getItem(id);
    if (!existingItem) {
      return res.status(404).json(
        helpers.errorResponse('Item no encontrado', 404)
      );
    }
    
    // Validar nombre si está presente
    if (nombre && !validators.validateLength(nombre, 3, 100)) {
      return res.status(400).json(
        helpers.errorResponse('El nombre debe tener entre 3 y 100 caracteres', 400)
      );
    }
    
    // Validar precio si está presente
    if (precio !== undefined && !validators.validateNumber(precio)) {
      return res.status(400).json(
        helpers.errorResponse('El precio debe ser un número válido', 400)
      );
    }
    
    // Actualizar el item
    const updatedData = {};
    if (nombre) updatedData.nombre = nombre;
    if (descripcion) updatedData.descripcion = descripcion;
    if (precio !== undefined) updatedData.precio = precio;
    if (categoria) updatedData.categoria = categoria;
    
    const updatedItem = store.updateItem(id, updatedData);
    
    res.json(
      helpers.successResponse(updatedItem, 'Item actualizado exitosamente')
    );
  } catch (error) {
    console.error('Error en updateItem:', error);
    res.status(500).json(
      helpers.errorResponse('Error al actualizar el item', 500)
    );
  }
};

// DELETE - Eliminar un item
const deleteItem = (req, res) => {
  try {
    const { id } = req.params;
    
    // Validar ID
    if (!validators.validateId(id)) {
      return res.status(400).json(
        helpers.errorResponse('ID inválido', 400)
      );
    }
    
    // Verificar que el item existe
    const existingItem = store.getItem(id);
    if (!existingItem) {
      return res.status(404).json(
        helpers.errorResponse('Item no encontrado', 404)
      );
    }
    
    const deleted = store.deleteItem(id);
    
    if (deleted) {
      res.json(
        helpers.successResponse(
          { id: parseInt(id) },
          'Item eliminado exitosamente'
        )
      );
    } else {
      res.status(500).json(
        helpers.errorResponse('Error al eliminar el item', 500)
      );
    }
  } catch (error) {
    console.error('Error en deleteItem:', error);
    res.status(500).json(
      helpers.errorResponse('Error al eliminar el item', 500)
    );
  }
};

// Obtener estadísticas
const getStats = (req, res) => {
  try {
    const stats = store.getStats();
    res.json(
      helpers.successResponse(stats)
    );
  } catch (error) {
    console.error('Error en getStats:', error);
    res.status(500).json(
      helpers.errorResponse('Error al obtener estadísticas', 500)
    );
  }
};

module.exports = {
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem,
  getStats
};
