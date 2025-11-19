# Tarea 3 - CLI (Node.js)

Aplicación de consola (sin iconos) con base de datos en archivo JSON. Permite insertar, listar, buscar, actualizar y eliminar registros de colecciones.

## Requisitos
- Node.js 16+ instalado (Windows PowerShell)

## Ejecutar en modo interactivo
```powershell
Push-Location "c:\Users\kalco\OneDrive\Pictures\Documents\Tarea3"
node src/index.js
Pop-Location
```

## Comandos (modo no interactivo)

### CRUD Básico
- Listar:
```powershell
node src/index.js list --collection items
```
- Agregar:
```powershell
node src/index.js add --collection items --data '{\"nombre\":\"Ejemplo\",\"descripcion\":\"Algo\"}'
```
- Obtener por id:
```powershell
node src/index.js get --collection items --id 1
```
- Actualizar por id:
```powershell
node src/index.js update --collection items --id 1 --data '{\"descripcion\":\"Nuevo texto\"}'
```
- Eliminar por id:
```powershell
node src/index.js remove --collection items --id 1
```

### Búsquedas
- Búsqueda simple (contiene texto):
```powershell
node src/index.js search --collection items --field nombre --value eje
```
- Búsqueda avanzada (operadores: =, !=, >, <, >=, <=, contains):
```powershell
node src/index.js asearch --collection usuarios --field edad --operator ">" --value 18
```
- Búsqueda multi-criterio:
```powershell
node src/index.js find --collection usuarios --criteria '[{\"field\":\"edad\",\"operator\":\">\",\"value\":18},{\"field\":\"activo\",\"operator\":\"=\",\"value\":true}]'
```

### CSV (Exportar/Importar)
- Exportar colección a CSV:
```powershell
node src/index.js export --collection usuarios --out usuarios.csv
```
- Importar desde CSV:
```powershell
node src/index.js import --collection usuarios --in usuarios.csv
```

### Backup y Restore
- Crear backup:
```powershell
node src/index.js backup
```
- Listar backups:
```powershell
node src/index.js list-backups
```
- Restaurar desde backup:
```powershell
node src/index.js restore --backup "backups\db-2025-11-19T21-30-00.json"
```

### Historial de cambios
- Ver historial completo:
```powershell
node src/index.js history
```
- Ver últimas 10 entradas:
```powershell
node src/index.js history --limit 10
```

## Colecciones y Validaciones
El archivo `config/schema.json` define colecciones, campos, tipos, longitudes, y reglas de unicidad:
- **items**: `nombre` (string, requerido, 2-100 chars), `descripcion` (string, opcional, max 500)
- **usuarios**: `nombre` (string, requerido, 2-100), `email` (string, requerido, único, max 150), `edad` (number, opcional, 0-150), `activo` (boolean, opcional)

Las validaciones se aplican automáticamente en add/update.

## Características Avanzadas
1. **Validaciones estrictas**: tipos, longitud, rangos, unicidad
2. **Búsqueda avanzada**: operadores =, !=, >, <, >=, <=, contains
3. **Búsqueda multi-criterio**: varios campos y condiciones simultáneas
4. **Export/Import CSV**: compatibilidad con Excel y hojas de cálculo
5. **Backup automático**: crea respaldos con timestamp, restauración segura
6. **Historial completo**: registra todas las operaciones CRUD con before/after
7. **IDs autoincrementales**: por colección, sin colisiones
8. **Sin dependencias externas**: solo Node.js estándar

## Estructura de archivos
```
Tarea3/
├── src/
│   ├── index.js       # CLI principal
│   ├── menu.js        # Modo interactivo
│   ├── storage.js     # CRUD y búsquedas
│   ├── validator.js   # Validaciones estrictas
│   ├── db.js          # Manejo de JSON
│   ├── csv.js         # Export/Import CSV
│   └── backup.js      # Backup/Restore
├── config/
│   └── schema.json    # Definición de colecciones
├── data/
│   └── db.json        # Base de datos JSON
├── backups/           # Respaldos automáticos
└── README.md
```