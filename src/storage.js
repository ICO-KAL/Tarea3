const { loadDb, saveDb, getCollection, nextId } = require('./db');

class Storage {
  constructor(collectionName, validator = null) {
    if (!collectionName) throw new Error('Nombre de colección requerido');
    this.collectionName = collectionName;
    this.validator = validator;
  }

  _load() {
    const db = loadDb();
    const col = getCollection(db, this.collectionName);
    return { db, col };
  }

  _logHistory(db, action, recordId, before, after) {
    if (!db._history) db._history = [];
    db._history.push({
      timestamp: new Date().toISOString(),
      collection: this.collectionName,
      action,
      recordId,
      before,
      after,
    });
  }

  list() {
    const { col } = this._load();
    return col;
  }

  get(id) {
    const { col } = this._load();
    return col.find(r => String(r.id) === String(id)) || null;
  }

  add(data) {
    if (this.validator) {
      const v = this.validator.validate(data, false);
      if (!v.valid) throw new Error('Validación: ' + v.errors.join(', '));
      const u = this.validator.checkUnique(data);
      if (!u.valid) throw new Error('Unicidad: ' + u.errors.join(', '));
    }

    const { db, col } = this._load();
    const record = { ...data, id: nextId(db, this.collectionName), createdAt: new Date().toISOString() };
    col.push(record);
    this._logHistory(db, 'add', record.id, null, record);
    saveDb(db);
    return record;
  }

  update(id, partial) {
    if (this.validator) {
      const v = this.validator.validate(partial, true);
      if (!v.valid) throw new Error('Validación: ' + v.errors.join(', '));
      const u = this.validator.checkUnique(partial, id);
      if (!u.valid) throw new Error('Unicidad: ' + u.errors.join(', '));
    }

    const { db, col } = this._load();
    const idx = col.findIndex(r => String(r.id) === String(id));
    if (idx === -1) return null;
    const before = { ...col[idx] };
    col[idx] = { ...col[idx], ...partial, id: col[idx].id, updatedAt: new Date().toISOString() };
    this._logHistory(db, 'update', id, before, col[idx]);
    saveDb(db);
    return col[idx];
  }

  remove(id) {
    const { db, col } = this._load();
    const idx = col.findIndex(r => String(r.id) === String(id));
    if (idx === -1) return false;
    const before = { ...col[idx] };
    col.splice(idx, 1);
    this._logHistory(db, 'remove', id, before, null);
    saveDb(db);
    return true;
  }

  search(field, value) {
    const { col } = this._load();
    const v = String(value).toLowerCase();
    return col.filter(r => r[field] !== undefined && String(r[field]).toLowerCase().includes(v));
  }

  advancedSearch(field, operator, value) {
    const { col } = this._load();
    return col.filter(r => {
      const fval = r[field];
      if (fval === undefined) return false;
      switch (operator) {
        case '=': return fval === value;
        case '!=': return fval !== value;
        case '>': return fval > value;
        case '<': return fval < value;
        case '>=': return fval >= value;
        case '<=': return fval <= value;
        case 'contains': return String(fval).toLowerCase().includes(String(value).toLowerCase());
        default: return false;
      }
    });
  }

  multiSearch(criteria) {
    const { col } = this._load();
    return col.filter(r => {
      for (const c of criteria) {
        const fval = r[c.field];
        if (fval === undefined) return false;
        let match = false;
        switch (c.operator) {
          case '=': match = fval === c.value; break;
          case '!=': match = fval !== c.value; break;
          case '>': match = fval > c.value; break;
          case '<': match = fval < c.value; break;
          case '>=': match = fval >= c.value; break;
          case '<=': match = fval <= c.value; break;
          case 'contains': match = String(fval).toLowerCase().includes(String(c.value).toLowerCase()); break;
          default: return false;
        }
        if (!match) return false;
      }
      return true;
    });
  }

  getCrudStats() {
    const { db, col } = this._load();
    const history = (db._history || []).filter(h => h.collection === this.collectionName);
    
    const stats = {
      collection: this.collectionName,
      totalRecords: col.length,
      operations: {
        add: history.filter(h => h.action === 'add').length,
        update: history.filter(h => h.action === 'update').length,
        remove: history.filter(h => h.action === 'remove').length,
      },
      lastOperation: history.length > 0 ? history[history.length - 1] : null,
      records: col,
    };
    
    return stats;
  }
}

module.exports = { Storage };
