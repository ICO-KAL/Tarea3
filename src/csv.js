const fs = require('fs');
const path = require('path');

function toCSV(rows, fields) {
  if (!rows.length) return '';
  const header = fields || Object.keys(rows[0]);
  const lines = [header.join(',')];
  for (const row of rows) {
    const values = header.map(h => {
      const v = row[h];
      if (v === undefined || v === null) return '';
      const s = String(v);
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
    });
    lines.push(values.join(','));
  }
  return lines.join('\n');
}

function fromCSV(content) {
  const lines = content.split('\n').filter(l => l.trim());
  if (!lines.length) return [];
  const header = lines[0].split(',').map(h => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = parseCSVLine(lines[i]);
    if (parts.length !== header.length) continue;
    const obj = {};
    for (let j = 0; j < header.length; j++) {
      let val = parts[j].trim();
      // Try parse number
      if (val && !isNaN(val)) val = Number(val);
      // Try parse boolean
      if (val === 'true') val = true;
      if (val === 'false') val = false;
      obj[header[j]] = val;
    }
    rows.push(obj);
  }
  return rows;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; } else { inQuotes = !inQuotes; }
    } else if (c === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += c;
    }
  }
  result.push(current);
  return result;
}

function exportToCSV(outputPath, rows, fields) {
  const csv = toCSV(rows, fields);
  fs.writeFileSync(outputPath, csv, 'utf8');
}

function importFromCSV(inputPath) {
  const content = fs.readFileSync(inputPath, 'utf8');
  return fromCSV(content);
}

module.exports = { exportToCSV, importFromCSV, toCSV, fromCSV };
