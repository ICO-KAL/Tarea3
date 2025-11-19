### Agregar usuarios
```powershell
# Usuario válido
node src/index.js add --collection usuarios --data '{\"nombre\":\"Juan Perez\",\"email\":\"juan@example.com\",\"edad\":25,\"activo\":true}'

# Error: email duplicado (unicidad)
node src/index.js add --collection usuarios --data '{\"nombre\":\"Pedro\",\"email\":\"juan@example.com\",\"edad\":22}'

# Error: nombre muy corto (minLength: 2)
node src/index.js add --collection usuarios --data '{\"nombre\":\"A\",\"email\":\"a@example.com\",\"edad\":30}'

# Error: edad fuera de rango (max: 150)
node src/index.js add --collection usuarios --data '{\"nombre\":\"Carlos\",\"email\":\"carlos@example.com\",\"edad\":200}'
```

## 2. Validaciones Estrictas

### Tipos de datos
```powershell
# Boolean correcto
node src/index.js add --collection usuarios --data '{\"nombre\":\"Ana\",\"email\":\"ana@example.com\",\"activo\":true}'

# Number correcto
node src/index.js add --collection usuarios --data '{\"nombre\":\"Luis\",\"email\":\"luis@example.com\",\"edad\":35}'
```

### Actualización con validación
```powershell
# Actualizar email (verifica unicidad)
node src/index.js update --collection usuarios --id 1 --data '{\"email\":\"nuevo@example.com\"}'

# Actualizar edad (verifica rango)
node src/index.js update --collection usuarios --id 1 --data '{\"edad\":26}'
```

## 3. Búsqueda Avanzada con Operadores

### Operadores numéricos
```powershell
# Mayor que
node src/index.js asearch --collection usuarios --field edad --operator ">" --value 28

# Menor o igual
node src/index.js asearch --collection usuarios --field edad --operator "<=" --value 30

# Igual
node src/index.js asearch --collection usuarios --field edad --operator "=" --value 25
```

### Operador contains (strings)
```powershell
node src/index.js asearch --collection usuarios --field nombre --operator contains --value "Perez"
```

### Operador != (diferente)
```powershell
node src/index.js asearch --collection usuarios --field activo --operator "!=" --value false
```

## 4. Búsqueda Multi-Criterio

### Combinar múltiples condiciones (AND)
```powershell
# Usuarios mayores de 28 Y activos
node src/index.js find --collection usuarios --criteria '[{\"field\":\"edad\",\"operator\":\">\",\"value\":28},{\"field\":\"activo\",\"operator\":\"=\",\"value\":true}]'

# Usuarios con nombre que contiene "Juan" Y edad <= 30
node src/index.js find --collection usuarios --criteria '[{\"field\":\"nombre\",\"operator\":\"contains\",\"value\":\"Juan\"},{\"field\":\"edad\",\"operator\":\"<=\",\"value\":30}]'
```

## 5. Export/Import CSV

### Exportar colección completa
```powershell
node src/index.js export --collection usuarios --out usuarios.csv
notepad usuarios.csv  # Ver en editor
```

### Importar desde CSV
```powershell
# Crear CSV manualmente
'nombre,email,edad,activo' | Out-File nuevos.csv -Encoding utf8
'Laura,laura@example.com,26,true' | Out-File nuevos.csv -Append -Encoding utf8
'Roberto,roberto@example.com,40,false' | Out-File nuevos.csv -Append -Encoding utf8

# Importar (salta filas inválidas)
node src/index.js import --collection usuarios --in nuevos.csv
```

## 6. Backup y Restore

### Crear backup manual
```powershell
node src/index.js backup
# Output: Backup creado: C:\...\backups\db-2025-11-19T22-24-35.json
```

### Listar backups disponibles
```powershell
node src/index.js list-backups
```

### Restaurar desde backup
```powershell
# Listar backups y copiar ruta
$backups = node src/index.js list-backups | ConvertFrom-Json
$ultimo = $backups[0]

# Restaurar (crea backup automático del estado actual)
node src/index.js restore --backup $ultimo
```

## 7. Historial de Cambios

### Ver todo el historial
```powershell
node src/index.js history
```

### Ver últimas 10 operaciones
```powershell
node src/index.js history --limit 10
```

### Ejemplo de entrada en historial
```json
{
  "timestamp": "2025-11-19T22:28:15.574Z",
  "collection": "usuarios",
  "action": "update",
  "recordId": "1",
  "before": {
    "nombre": "Juan Perez",
    "edad": 25
  },
  "after": {
    "nombre": "Juan Perez",
    "edad": 26,
    "updatedAt": "2025-11-19T22:28:15.574Z"
  }
}
```

## 8. Modo Interactivo (Menú)

```powershell
node src/index.js
```

Opciones del menú:
1. Listar registros
2. Agregar registro (con validaciones interactivas)
3. Buscar (simple)
4. Actualizar
5. Eliminar
6. Cambiar de colección (items ↔ usuarios)
7. Exportar a CSV
8. Importar desde CSV
9. Backup / Restore (submenu)
10. Ver historial
0. Salir

## Workflow Completo de Ejemplo

```powershell
# 1. Crear backup antes de cambios importantes
node src/index.js backup

# 2. Agregar datos
node src/index.js add --collection usuarios --data '{\"nombre\":\"Ana Gomez\",\"email\":\"ana@example.com\",\"edad\":28,\"activo\":true}'
node src/index.js add --collection usuarios --data '{\"nombre\":\"Luis Torres\",\"email\":\"luis@example.com\",\"edad\":35,\"activo\":true}'

# 3. Buscar usuarios activos mayores de 25
node src/index.js find --collection usuarios --criteria '[{\"field\":\"edad\",\"operator\":\">\",\"value\":25},{\"field\":\"activo\",\"operator\":\"=\",\"value\":true}]'

# 4. Exportar resultado a CSV
node src/index.js export --collection usuarios --out usuarios-activos.csv

# 5. Ver historial de operaciones
node src/index.js history --limit 5

# 6. Si hay error, restaurar backup
node src/index.js list-backups
node src/index.js restore --backup "backups\db-2025-11-19T22-24-35.json"
```