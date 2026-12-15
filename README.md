# Desafío Mental

Final — Plataformas de Desarrollo.

Plataforma de preguntas y respuestas con frontend en **React** y backend en **Node.js + Express** (API REST). Toma como base la versión del Parcial II y la lleva a una arquitectura lista para producción:

- persistencia en una base de datos relacional **MySQL** con **Prisma ORM**;
- **middlewares propios** de autenticación, autorización por rol, validación, existencia de recursos y manejo centralizado de errores;
- **notificaciones emergentes (toasts)** y **ventanas modales** reutilizables en la interfaz.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Node.js, Express 5, Prisma 6 (ORM), MySQL 8, Joi (validación), bcrypt (contraseñas), jsonwebtoken (JWT), cors, nodemon |
| Frontend | React 19, Vite 8, React Router 7 (Context API, hooks propios, React Portal para modales y toasts) |

## Requisitos

- **Node.js 20.12 o superior** (el servidor usa `process.loadEnvFile()` para leer `.env`). Verificar con `node -v`.
- **npm** (se instala junto con Node.js).
- **MySQL 8 o superior** iniciado en la computadora (puerto `3306` por defecto).
  En Windows: instalar *MySQL Community Server* con el instalador oficial y dejarlo configurado como servicio de Windows. Para ver la base se puede usar DBeaver, MySQL Workbench o `npx prisma studio`.

> Si en la misma computadora está instalado XAMPP, su MySQL también usa el puerto 3306: hay que dejarlo **detenido** para que no choque con MySQL Server.

## Estructura

```
desafio_mental_web_js/
├── backend/              API REST (Express + Prisma + MySQL)
│   ├── prisma/           esquema, migraciones y datos iniciales (seed)
│   └── src/
│       ├── routes/       rutas de la API
│       ├── middlewares/  authenticate, authorize, validate, resourceExists, errorHandler
│       ├── dtos/         esquemas de validación (Joi)
│       ├── controllers/  reciben la petición y responden
│       ├── models/       lógica de negocio y acceso a datos (Prisma)
│       └── utils/        reglas del juego, estadísticas, JWT, hash, formato de preguntas
└── frontend/             aplicación React (Vite)
    └── src/
        ├── api/          cliente HTTP y una función por endpoint
        ├── context/      sesión del usuario (AuthContext) y notificaciones (ToastContext)
        ├── hooks/        useAuth, useToast, useFetch, useTimer
        ├── components/   componentes reutilizables: Modal, ConfirmModal, ToastProvider, rutas protegidas...
        ├── pages/        pantallas del juego
        ├── panel/        panel de administración (/panel) y modal de alta/edición de preguntas
        └── utils/        formato de fechas y duración
```

Para usar la aplicación hay que tener **MySQL y los dos servidores iniciados a la vez**: el backend y el frontend, cada uno en su propia terminal.

## Inicio rápido

**0. Crear la base de datos** (una sola vez), desde DBeaver / Workbench o la consola `mysql -u root -p`:

```sql
CREATE DATABASE mental_challenge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Terminal 1 — backend** (puerto 3000), desde la carpeta raíz del proyecto:

```bash
cd backend
npm install
copy .env.example .env
```

Editar `backend/.env` y poner el usuario y la contraseña de MySQL en `DATABASE_URL` (ver la tabla más abajo). Después:

```bash
npx prisma migrate dev
npx prisma db seed
npm run dev
```

En macOS / Linux, en lugar de `copy` usar `cp .env.example .env`.

**Terminal 2 — frontend** (puerto 5173):

```bash
cd frontend
npm install
npm run dev
```

Abrir <http://localhost:5173>. Administrador: `admin` / `Admin1234` (panel en <http://localhost:5173/panel/login>).

Los pasos con explicaciones están a continuación.

## Instalación y ejecución del backend

Todos los comandos se ejecutan **dentro de la carpeta `backend`**.

```bash
cd backend
```

**1. Instalar las dependencias**

```bash
npm install
```

Si npm muestra un aviso sobre `install-scripts` (bcrypt, prisma), se puede ignorar: el proyecto funciona igual.

**2. Crear el archivo de configuración `.env`** a partir del ejemplo:

```bash
# Windows (PowerShell o CMD)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Contenido de `.env`:

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a MySQL: `mysql://USUARIO:CONTRASEÑA@HOST:PUERTO/BASE` | `mysql://root:MiClave123@localhost:3306/mental_challenge` |
| `JWT_SECRET` | Clave para firmar los tokens de sesión | cambiarla por un texto largo propio |
| `PORT` (opcional) | Puerto del servidor | `3000` si no se indica |

Si la contraseña de MySQL tiene caracteres especiales (`@ # % / : ?`), hay que escribirlos codificados en la URL (por ejemplo `@` → `%40`).

**3. Crear las tablas y cargar los datos iniciales**

La base `mental_challenge` tiene que existir (paso 0 del inicio rápido). Después:

```bash
npx prisma migrate dev
npx prisma db seed
```

El primer comando aplica las migraciones (crea las tablas en MySQL) y genera el cliente de Prisma. El segundo ejecuta el seed: **25 preguntas en 4 categorías** (con sus 4 opciones cada una) y el **usuario administrador**. El seed se puede repetir sin duplicar datos.

**4. Iniciar el servidor**

```bash
npm run dev
```

Debe aparecer `Servidor escuchando en http://localhost:3000`. Comprobación rápida: abrir <http://localhost:3000/api> en el navegador → `{"message":"API Desafío Mental funcionando"}`.

### Usuario administrador

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `Admin1234` | ADMIN |

El inicio de sesión es con **nombre de usuario** y contraseña. El registro público crea solo usuarios con rol USER; el administrador se crea con el seed. El panel de administración está en `/panel/login` (ver más abajo).

### Scripts del backend

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor con nodemon (se reinicia al guardar cambios) |
| `npx prisma migrate dev` | Aplica las migraciones pendientes y genera el cliente de Prisma |
| `npm run db:reset` | Borra todos los datos, vuelve a crear las tablas y carga el seed |
| `npx prisma db seed` | Vuelve a cargar preguntas y administrador (sin duplicar) |
| `npx prisma studio` | Abre una vista web de la base de datos |

## Modelo de datos

Definido en `backend/prisma/schema.prisma`:

```
User 1 ──< Game 1 ──< GameAnswer >── 1 Question 1 ──< Option
```

| Tabla | Qué guarda |
|---|---|
| `User` | Usuarios: nombre, email, contraseña (hash bcrypt) y rol (`ADMIN` / `USER`) |
| `Question` | Preguntas: categoría, enunciado, puntaje, `active` (baja lógica) |
| `Option` | Las 4 opciones de cada pregunta: texto, posición (0–3) y `isCorrect` |
| `Game` | Partidas: usuario, categoría, puntaje, aciertos, rachas, duración, estado (`COMPLETADA` / `ABANDONADA`) |
| `GameAnswer` | Respuestas de cada partida: qué pregunta, en qué orden, qué opción eligió, si fue correcta y cuándo |

- Una pregunta tiene **exactamente 4 opciones y una sola correcta** (lo garantiza la validación del backend).
- Borrar una partida borra sus respuestas (`onDelete: Cascade`); lo mismo pasa con las opciones de una pregunta.
- Las preguntas ya usadas en partidas no se borran físicamente: se ocultan (`active = false`) para mantener la integridad referencial del historial.

## Middlewares de la API

Cada ruta pasa por una cadena de middlewares propios antes de llegar al controlador (`backend/src/middlewares/`):

| Middleware | Qué hace | Respuesta si falla |
|---|---|---|
| `authenticate` | Verifica el token JWT del encabezado `Authorization` y guarda el usuario en `req.user` | 401 |
| `authorize(Role.ADMIN)` | Permite la ruta solo a los roles indicados (alta, baja y modificación de preguntas) | 403 |
| `validate(schema)` | Valida el `body` con Joi: tipos, campos obligatorios, formato de email, largo de contraseña, 4 opciones distintas y un índice correcto | 400 con `errors` por campo |
| `resourceExists(finder)` | Comprueba que el `:id` de la URL existe en la base antes de procesar (preguntas y partidas propias) | 404 |
| `errorHandler` | Último middleware: captura cualquier error, incluidos los de Prisma (registro duplicado, valor demasiado largo, recurso en uso) y responde siempre `{ "message": "..." }` | código HTTP adecuado |

Ejemplo de cadena: `PUT /api/questions/:id` → `authenticate` → `authorize(ADMIN)` → `resourceExists` → `validate(updateQuestionSchema)` → controlador.

## Instalación y ejecución del frontend

Abrir **otra terminal** en la carpeta raíz del proyecto (el backend tiene que seguir funcionando).

**1. Entrar a la carpeta `frontend` e instalar las dependencias**

```bash
cd frontend
npm install
```

Si la terminal está en `backend/`, usar `cd ../frontend`.

**2. Iniciar la aplicación**

```bash
npm run dev
```

**3. Abrir <http://localhost:5173> en el navegador.**

El frontend se conecta a `http://localhost:3000/api`. Si el backend usa otra dirección o puerto, crear `frontend/.env` a partir de `frontend/.env.example` y cambiar `VITE_API_URL`; después reiniciar `npm run dev`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la aplicación en modo desarrollo |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` para probarla |

### Pantallas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login`, `/registro` | Inicio de sesión y registro | sin sesión |
| `/` | Menú: estadísticas, nueva partida, porcentaje por categoría | con sesión |
| `/partida/:id` | Partida: 15 s por pregunta, corrección durante 2 s, «Salir» con confirmación | con sesión |
| `/resultados/:id` | Resultados y repaso de las respuestas | con sesión |
| `/historial` | Historial con resumen y filtros por categoría y estado | con sesión |
| `/ranking` | Top 10 de partidas completadas | con sesión |

- La sesión se guarda en el navegador (solo el token) y se recupera al volver a entrar; «Cerrar sesión» la termina.
- Las rutas con sesión redirigen al login. La protección real está en el backend (401/403).
- Si se recarga la página durante una partida, esa partida queda registrada como abandonada.

### Panel de administración

Interfaz aparte, con su propio inicio de sesión y menú lateral. Solo entran usuarios con rol ADMIN (un jugador recibe «Esta cuenta no tiene permisos de administrador»).

| Ruta | Pantalla |
|---|---|
| `/panel/login` | Inicio de sesión del panel |
| `/panel` | Resumen: preguntas activas, categorías, jugadores; preguntas por categoría |
| `/panel/preguntas` | Tabla de preguntas con filtro por categoría y búsqueda. **Alta y edición en un modal**, eliminación con modal de confirmación |
| `/panel/usuarios` | Usuarios registrados y su rol |

Dirección: <http://localhost:5173/panel/login> (usuario `admin`, contraseña `Admin1234`).

### Notificaciones (toasts)

Mensajes emergentes arriba al centro de la pantalla que se cierran solos a los 4 segundos (`ToastProvider` + hook `useToast()`).

| Tipo | Cuándo aparece |
|---|---|
| Éxito | Registro correcto; pregunta creada, modificada o eliminada; partida finalizada |
| Error | Inicio de sesión fallido (juego y panel); el servidor rechaza la petición por falta de permisos (403, se muestra automáticamente desde el cliente HTTP) o por datos inválidos |
| Advertencia | Intentar iniciar una partida en una categoría sin preguntas suficientes; abandonar una partida; campos de login vacíos |

### Ventanas modales

Componente reutilizable `Modal` (React Portal sobre `#modal-root`, se cierra con Escape o clic afuera) y `ConfirmModal` construido sobre él:

| Modal | Dónde |
|---|---|
| Confirmar abandonar la partida (queda registrada como abandonada y no suma al ranking) | `/partida/:id`, botón × |
| Confirmar eliminar una pregunta | `/panel/preguntas` |
| Formulario de alta y edición de preguntas | `/panel/preguntas`, botones «Nueva pregunta» y «Editar» |

## API REST

Base: `http://localhost:3000/api`. Las rutas protegidas necesitan el encabezado `Authorization: Bearer <token>` (el token se obtiene en el login).

### Autenticación y usuarios

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/register` | público | Registro (`username`, `email`, `password`, `confirmPassword`) |
| POST | `/auth/login` | público | Inicio de sesión → `{ token, user }` |
| GET | `/auth/profile` | con sesión | Datos del usuario del token (recuperar la sesión) |
| GET | `/users` | ADMIN | Lista de usuarios |

### Preguntas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/questions/categories` | con sesión | Categorías y cantidad de preguntas en cada una |
| GET | `/questions?category=` | ADMIN | Banco de preguntas (filtro opcional por categoría) |
| GET | `/questions/:id` | ADMIN | Una pregunta (404 si no existe) |
| POST | `/questions` | ADMIN | Crear pregunta |
| PUT | `/questions/:id` | ADMIN | Modificar pregunta (se pueden enviar solo los campos a cambiar; 404 si no existe) |
| DELETE | `/questions/:id` | ADMIN | Eliminar pregunta (baja lógica; 404 si no existe) |

Cuerpo para crear una pregunta:

```json
{
  "category": "JavaScript basico",
  "statement": "¿Qué devuelve typeof null?",
  "options": ["\"null\"", "\"object\"", "\"undefined\"", "\"number\""],
  "correctIndex": 1,
  "points": 10
}
```

En la base las opciones se guardan en la tabla `Option`; la API las expone como lista de textos más `correctIndex` para que el frontend sea simple.

### Partidas, historial, estadísticas y ranking

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/games` | con sesión | Iniciar partida (`category`, `amount`: 5 o 10) → primera pregunta |
| POST | `/games/:id/answers` | con sesión | Responder la pregunta actual (`questionId`, `selectedIndex`: 0–3 o `null` si se acabó el tiempo) |
| PATCH | `/games/:id/abandon` | con sesión | Abandonar la partida |
| GET | `/games/:id` | con sesión | Resultado de una partida terminada |
| GET | `/games/history?category=&status=` | con sesión | Historial propio (`status`: `completada` o `abandonada`) |
| GET | `/stats/me` | con sesión | Estadísticas del menú |
| GET | `/stats/me/categories/:category` | con sesión | Porcentaje de aciertos en una categoría |
| GET | `/ranking` | con sesión | Top 10 de partidas completadas |

Las rutas `/games/:id...` responden 404 si la partida no existe o pertenece a otro usuario.

### Códigos de respuesta

Todas las respuestas de error tienen el formato `{ "message": "..." }` (los errores de validación agregan `errors` con el detalle por campo).

| Código | Significado |
|---|---|
| 200 / 201 | Correcto / recurso creado |
| 400 | Datos inválidos (validación Joi, JSON mal formado, valor demasiado largo para la base) |
| 401 | Sin sesión, token inválido o vencido, credenciales incorrectas |
| 403 | El rol no permite la operación |
| 404 | Ruta o recurso inexistente |
| 409 | Conflicto: usuario o email ya registrado, preguntas insuficientes, partida terminada, pregunta ya respondida |
| 500 | Error interno del servidor |

## Decisiones de diseño

- **Las respuestas correctas solo las conoce el servidor.** Las preguntas se envían al jugador de a una y sin la respuesta correcta; el servidor valida cada respuesta, calcula puntaje y rachas, y no acepta respuestas fuera de tiempo (15 s por pregunta más un margen de 3 s), repetidas ni de otra pregunta.
- **La partida termina sola** al responder la última pregunta; no existe una ruta para «terminar» antes de tiempo.
- **Las reglas de los parciales se conservan:** selección de preguntas sin repetir dentro de la partida, mensajes según porcentaje, historial con filtros, ranking (puntaje ↓, duración ↑, fecha ↑). Las funciones de estadística (recursión y composición) están en `backend/src/utils/stats.js`.
- **Una partida sin terminar** queda registrada como abandonada cuando el usuario inicia otra.
- **Eliminar una pregunta** la oculta (`active = false`) en lugar de borrarla, para no romper el historial de partidas que ya la usaron (integridad referencial).
- **Editar las opciones** de una pregunta actualiza las mismas filas de `Option` (misma posición), dentro de una transacción.
- **Arquitectura MVC:** rutas → middlewares → controladores → modelos → Prisma → MySQL.

## Problemas frecuentes

| Mensaje | Solución |
|---|---|
| `Falta JWT_SECRET en el archivo .env` | Crear `.env` (paso 2) y completar `JWT_SECRET` |
| `ENOENT ... .env` | Ejecutar los comandos dentro de `backend/` |
| `P1001: Can't reach database server at localhost:3306` | MySQL no está iniciado: abrir `services.msc` e iniciar el servicio MySQL |
| `P1000: Authentication failed` / `Access denied for user` | Usuario o contraseña incorrectos en `DATABASE_URL` |
| `P1003: Database mental_challenge does not exist` | Crear la base (paso 0 del inicio rápido) |
| `EADDRINUSE :::3000` | El puerto está ocupado: cerrar el otro servidor o definir `PORT=3001` en `.env` |
| `EPERM: operation not permitted, rename ... query_engine` (Windows) | Detener el servidor (`Ctrl+C`), ejecutar `npx prisma generate` y volver a iniciarlo |
| `connect ECONNREFUSED 127.0.0.1:3000` | El servidor no está iniciado: `npm run dev` |
| «No se pudo conectar con el servidor» (en la aplicación) | El backend no está iniciado o usa otro puerto: `npm run dev` en `backend/` o revisar `VITE_API_URL` |
