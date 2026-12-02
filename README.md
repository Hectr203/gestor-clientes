# Gestor de Clientes

Aplicación web full-stack para gestionar un directorio de clientes con operaciones CRUD completas (Crear, Leer, Actualizar y Eliminar), validación en cliente y servidor, manejo centralizado de errores y persistencia en SQLite.

## Stack Tecnológico

- **Backend:** Node.js, TypeScript, Express 5, Prisma 6, Zod, Helmet, CORS
- **Base de datos:** SQLite (con migraciones SQL versionadas vía Prisma)
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React, Sonner
- **Pruebas:** `tsx --test` (`node:test` + `node:assert/strict`)

## Estructura del Proyecto

```text
gestor-clientes/
├── backend/
│   ├── prisma/
│   │   ├── migrations/              # Migraciones SQL de SQLite
│   │   ├── schema.prisma            # Modelo Cliente
│   │   └── seed.ts                  # Semilla idempotente con 20 clientes iniciales
│   ├── src/
│   │   ├── config/                  # Variables de entorno y cliente Prisma
│   │   ├── modules/clientes/        # Rutas, controlador, servicio, repositorio, esquemas y tests
│   │   ├── shared/                  # Errores tipados y middlewares de validación/errores
│   │   ├── app.ts                   # Configuración de Express
│   │   └── server.ts                # Arranque HTTP y cierre controlado
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/App.tsx
│   │   ├── components/ui/Pagination.tsx # Paginación genérica reutilizable
│   │   ├── modules/clientes/        # Componentes, hook, servicio, validación y tests
│   │   ├── services/clienteApi.ts
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts               # Proxy /api -> http://localhost:3001
├── .gitignore
└── README.md
```

## Requisitos Previos

- **Node.js** `>= 18` (probado en `v22`)
- **npm** `>= 9`

---

## Instalación y Ejecución Paso a Paso

### 1. Backend (API + SQLite)

Abre una terminal en la carpeta raíz `gestor-clientes/` y ejecuta:

```bash
cd backend
npm install
```

Crea el archivo de variables de entorno `.env` a partir de `.env.example`:

- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```

Ejecuta las migraciones de SQLite, genera el cliente Prisma y carga automáticamente los **20 clientes iniciales** de prueba:

```bash
npm run db:migrate
```

> Si vas a aplicar migraciones existentes sin modo interactivo (por ejemplo en un entorno limpio de evaluación), ejecuta:
> ```bash
> npm run db:migrate:deploy && npm run db:generate && npm run db:seed
> ```
> También puedes ejecutar `npm run db:seed` por separado en cualquier momento; es idempotente y no duplica registros.

Levanta el servidor backend en modo desarrollo:

```bash
npm run dev
```

El backend quedará escuchando en `http://localhost:3001`. Puedes comprobar su estado en `http://localhost:3001/api/health`.

---

### 2. Frontend (React + Vite)

Abre una **segunda terminal** en `gestor-clientes/` y ejecuta:

```bash
cd frontend
npm install
npm run dev
```

Abre en tu navegador `http://localhost:5173`.
Vite redirige automáticamente las peticiones `/api/*` hacia `http://localhost:3001` (también puedes sobrescribir el destino con `VITE_API_URL`).

---

## Pruebas y Compilación

### Backend

```bash
cd backend
npm run typecheck   # Verificación estricta de tipos TypeScript
npm test            # Pruebas unitarias y de integración HTTP contra SQLite aislado
npm run build       # Compilación a dist/
```

### Frontend

```bash
cd frontend
npm run typecheck   # Verificación estricta de tipos TypeScript
npm test            # Pruebas de validación de formulario en cliente
npm run build       # Compilación de producción con Vite en dist/
```

---

## Contrato de la API REST

Base URL en desarrollo: `http://localhost:3001/api`

| Método | Ruta | Descripción | Código exitoso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica estado del servidor | `200 OK` |
| `GET` | `/api/clientes` | Lista clientes (acepta `?q=`, `?page=`, `?limit=`, `?orden=recientes\|nombre_asc\|empresa_asc`; devuelve `data` y `meta`) | `200 OK` |
| `GET` | `/api/clientes/:id` | Obtiene un cliente por ID | `200 OK` |
| `POST` | `/api/clientes` | Crea un nuevo cliente | `201 Created` |
| `PUT` | `/api/clientes/:id` | Actualiza un cliente existente | `200 OK` |
| `DELETE` | `/api/clientes/:id` | Elimina un cliente | `200 OK` |

### Modelo `Cliente`

| Campo | Tipo | Reglas |
| :--- | :--- | :--- |
| `id` | `number` | Entero autoincremental, llave primaria |
| `nombre_completo` | `string` | Obligatorio, 1–120 caracteres |
| `email` | `string` | Obligatorio, formato válido, único, normalizado a minúsculas |
| `telefono` | `string \| null` | Opcional; si tiene contenido debe tener exactamente 10 dígitos numéricos (vacío se guarda como `null`) |
| `empresa` | `string` | Obligatorio, 1–120 caracteres |

### Errores estándar de la API

- `400 VALIDACION_ERROR`: campos obligatorios vacíos, email/teléfono inválido o propiedades extra (incluye `detalles` por campo).
- `400 JSON_INVALIDO`: cuerpo JSON malformado.
- `404 RECURSO_NO_ENCONTRADO`: cliente o ruta inexistente.
- `409 CONFLICTO_EMAIL`: correo electrónico duplicado (`UNIQUE` en SQLite).
- `500 ERROR_INTERNO`: error interno controlado sin filtrar trazas.

---

## Decisiones Arquitectónicas Pragmáticas

- **Arquitectura modular por dominio:** el backend separa `routes`, `controller`, `service` (desacoplado de Express y Prisma mediante `ClienteRepositorioPort`) y `repository`.
- **SQLite + Prisma 6:** persistencia local sin contenedores ni servicios externos, con migraciones SQL reales en `backend/prisma/migrations/`.
- **Validación doble y normalización:** el formulario valida campos vacíos y formato de correo antes de enviar la petición; el backend revalida con Zod (`.strict()`), normaliza el `email` a minúsculas y convierte `telefono` vacío en `null`.
- **Simplicidad, vistas y accesibilidad en UI:** estado local React sin stores globales innecesarios, selector entre vista **Lista** (10 registros/página) y **Tarjetas** (12 registros/página en cuadrícula armónica), modales accesibles con cierre por tecla `Escape` y manejo explícito de carga, error con reintento, listado vacío y confirmación antes de eliminar.
