const { loadDb, getCollection } = require('./db');

class Validator {
  constructor(collectionName, schema) {
    this.collectionName = collectionName;
    this.schema = schema;
  }

  validate(data, isUpdate = false) {
    const errors = [];
    const fields = this.schema.fields || [];

    for (const field of fields) {
      const value = data[field.name];
      const hasValue = value !== undefined && value !== null && value !== '';

      // Required check (solo en add, no en update)
      if (!isUpdate && field.required && !hasValue) {
        errors.push(`Campo "${field.name}" es requerido`);
        continue;
      }

      if (!hasValue) continue;

      // Type check
      if (field.type === 'string' && typeof value !== 'string') {
        errors.push(`Campo "${field.name}" debe ser string`);
      }
      if (field.type === 'number' && typeof value !== 'number') {
        errors.push(`Campo "${field.name}" debe ser number`);
      }
      if (field.type === 'boolean' && typeof value !== 'boolean') {
        errors.push(`Campo "${field.name}" debe ser boolean`);
      }

      // Length check
      if (field.maxLength && typeof value === 'string' && value.length > field.maxLength) {
        errors.push(`Campo "${field.name}" excede longitud maxima de ${field.maxLength}`);
      }
      if (field.minLength && typeof value === 'string' && value.length < field.minLength) {
        errors.push(`Campo "${field.name}" requiere longitud minima de ${field.minLength}`);
      }

      // Range check for numbers
      if (field.min !== undefined && typeof value === 'number' && value < field.min) {
        errors.push(`Campo "${field.name}" debe ser >= ${field.min}`);
      }
      if (field.max !== undefined && typeof value === 'number' && value > field.max) {
        errors.push(`Campo "${field.name}" debe ser <= ${field.max}`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  checkUnique(data, excludeId = null) {
    const fields = this.schema.fields || [];
    const uniqueFields = fields.filter(f => f.unique);
    if (!uniqueFields.length) return { valid: true, errors: [] };

    const db = loadDb();
    const col = getCollection(db, this.collectionName);
    const errors = [];

    for (const field of uniqueFields) {
      const value = data[field.name];
      if (value === undefined || value === null) continue;

      const exists = col.find(r => {
        if (excludeId && String(r.id) === String(excludeId)) return false;
        return r[field.name] === value;
      });

      if (exists) {
        errors.push(`Campo "${field.name}" con valor "${value}" ya existe`);
      }
    }

    return { valid: errors.length === 0, errors };
  }
}

module.exports = { Validator };
