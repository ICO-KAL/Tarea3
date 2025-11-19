// Validadores para los datos

// Validar que los campos requeridos estén presentes
function validateRequiredFields(data, requiredFields) {
  const missingFields = [];
  
  for (const field of requiredFields) {
    if (!data[field] || data[field].toString().trim() === '') {
      missingFields.push(field);
    }
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields
  };
}

// Validar que el ID sea válido
function validateId(id) {
  const numId = parseInt(id);
  return !isNaN(numId) && numId > 0;
}

// Validar formato de email
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validar longitud de texto
function validateLength(text, minLength, maxLength) {
  const length = text ? text.length : 0;
  return length >= minLength && length <= maxLength;
}

// Validar que sea un número
function validateNumber(value) {
  return !isNaN(parseFloat(value)) && isFinite(value);
}

module.exports = {
  validateRequiredFields,
  validateId,
  validateEmail,
  validateLength,
  validateNumber
};
