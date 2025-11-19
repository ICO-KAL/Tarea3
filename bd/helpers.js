// Funciones auxiliares para la base de datos

// Filtrar items por criterios
function filterItems(items, filters) {
  if (!filters || Object.keys(filters).length === 0) {
    return items;
  }
  
  return items.filter(item => {
    for (const key in filters) {
      if (item[key] === undefined || item[key] !== filters[key]) {
        return false;
      }
    }
    return true;
  });
}

// Ordenar items
function sortItems(items, sortBy = 'id', order = 'asc') {
  return [...items].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (aValue < bValue) return order === 'asc' ? -1 : 1;
    if (aValue > bValue) return order === 'asc' ? 1 : -1;
    return 0;
  });
}

// Paginar resultados
function paginateItems(items, page = 1, limit = 10) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  return {
    data: items.slice(startIndex, endIndex),
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(items.length / limit),
      totalItems: items.length,
      itemsPerPage: limit,
      hasNextPage: endIndex < items.length,
      hasPrevPage: page > 1
    }
  };
}

// Buscar en múltiples campos
function searchItems(items, searchTerm, fields) {
  if (!searchTerm) return items;
  
  const term = searchTerm.toLowerCase();
  return items.filter(item => {
    return fields.some(field => {
      const value = item[field];
      return value && value.toString().toLowerCase().includes(term);
    });
  });
}

// Formatear respuesta de éxito
function successResponse(data, message = 'Operación exitosa') {
  return {
    success: true,
    message,
    data
  };
}

// Formatear respuesta de error
function errorResponse(message, code = 400) {
  return {
    success: false,
    error: message,
    code
  };
}

module.exports = {
  filterItems,
  sortItems,
  paginateItems,
  searchItems,
  successResponse,
  errorResponse
};
