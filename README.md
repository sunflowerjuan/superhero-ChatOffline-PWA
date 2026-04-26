# ChatOffline

Aplicacion web tipo chat para superheroes con soporte offline mediante Service Worker, Cache Storage y PouchDB. El proyecto incluye un cliente web servido desde `public/` y un backend sencillo en Express expuesto bajo `/api`.

## Objetivo del proyecto

Este proyecto fue utilizado para practicar:

- Consumo de API REST con `fetch`
- Registro y uso de `Service Worker`
- Estrategias de cache para funcionamiento offline
- Almacenamiento temporal local con `PouchDB`
- Sincronizacion diferida de mensajes cuando vuelve la conexion

## Tecnologias principales

- Node.js
- Express
- body-parser
- JavaScript en cliente
- Service Worker
- PouchDB
- jQuery Toast (`mdtoast`)

## Estructura general

```text
ChatOffline/
├── public/
│   ├── css/
│   ├── img/
│   ├── js/
│   │   ├── libs/
│   │   ├── app.js
│   │   ├── sw-db.js
│   │   └── sw-utils.js
│   ├── index.html
│   ├── manifest.json
│   └── sw.js
├── server/
│   ├── routes.js
│   └── server.js
├── EVIDENCE.md
├── package.json
└── README.md
```

## Requisitos

- Node.js instalado
- npm disponible en consola

## Instalacion

Desde la raiz del proyecto ejecute:

```bash
npm install
```

## Ejecucion

### Desarrollo

```bash
npm run dev
```

### Produccion

```bash
npm start
```

La aplicacion queda disponible en:

```text
http://localhost:3000
```

## Funcionamiento general

- El frontend carga la interfaz del chat desde `public/index.html`.
- El backend Express sirve los archivos estaticos y publica la API en `/api`.
- Los mensajes se consultan con `GET /api`.
- Los nuevos mensajes se crean con `POST /api`.
- Los mensajes pueden eliminarse con `DELETE /api/:id`.
- Cuando el navegador soporta `Background Sync`, los mensajes enviados offline pueden guardarse primero en PouchDB y luego sincronizarse.

## Endpoints

Base URL local:

```text
http://localhost:3000
```

### 1. Obtener todos los mensajes

**Endpoint**

```http
GET /api
```

**Body que recibe**

No aplica.

**Respuesta exitosa**

`200 OK`

```json
[
  {
    "_id": "1",
    "user": "spiderman",
    "mensaje": "Hola Mundo"
  }
]
```

**Descripcion**

Retorna el arreglo completo de mensajes almacenados actualmente en memoria en el servidor.

### 2. Crear un nuevo mensaje

**Endpoint**

```http
POST /api
```

**Headers**

```http
Content-Type: application/json
```

**Body que recibe**

```json
{
  "user": "hulk",
  "mensaje": "Hola desde el API"
}
```

**Campos**

- `user`: nombre del personaje o usuario que envia el mensaje.
- `mensaje`: contenido textual del mensaje.

**Validaciones**

- `user` no puede venir vacio, nulo o solo con espacios.
- `mensaje` no puede venir vacio, nulo o solo con espacios.

**Respuesta exitosa**

`200 OK`

```json
{
  "ok": true,
  "mensaje": {
    "_id": "2",
    "mensaje": "Hola desde el API",
    "user": "hulk"
  }
}
```

**Respuesta con error de validacion**

`400 Bad Request`

```json
{
  "ok": false,
  "error": "Los campos user y mensaje son obligatorios."
}
```

**Descripcion**

Crea un mensaje nuevo y asigna el `_id` de forma autosecuencial desde el servidor.

### 3. Eliminar un mensaje por id

**Endpoint**

```http
DELETE /api/:id
```

Ejemplo:

```http
DELETE /api/2
```

**Body que recibe**

No aplica.

**Parametro de ruta**

- `id`: identificador `_id` del mensaje que se desea eliminar.

**Respuesta exitosa**

`200 OK`

```json
{
  "ok": true,
  "mensaje": {
    "_id": "2",
    "mensaje": "Hola desde el API",
    "user": "hulk"
  }
}
```

**Respuesta cuando no existe el id**

`404 Not Found`

```json
{
  "ok": false,
  "error": "No existe un mensaje con el _id indicado."
}
```

**Descripcion**

Busca el mensaje por `_id`, lo elimina del arreglo del servidor y retorna el registro eliminado.

## Flujo offline

El proyecto incluye soporte offline desde el cliente:

- `public/sw.js`: registra estrategias de cache y escucha eventos `fetch` y `sync`.
- `public/js/sw-utils.js`: maneja actualizacion de cache y fallback cuando la red falla.
- `public/js/sw-db.js`: guarda mensajes pendientes en `PouchDB` y los sincroniza despues.
- `public/js/app.js`: consume la API, renderiza mensajes y muestra notificaciones Toast.

## Archivos importantes

- [server/server.js](</c:/Users/xdjua/Documents/ING SISTEMAS Y COMPUTACION/SEMESTRE VIII/ELECTIVA III/SESION 15/ChatOffline/server/server.js:1>): inicia Express, configura middlewares y publica `/api`.
- [server/routes.js](</c:/Users/xdjua/Documents/ING SISTEMAS Y COMPUTACION/SEMESTRE VIII/ELECTIVA III/SESION 15/ChatOffline/server/routes.js:1>): implementa los endpoints de mensajes.
- [public/js/app.js](</c:/Users/xdjua/Documents/ING SISTEMAS Y COMPUTACION/SEMESTRE VIII/ELECTIVA III/SESION 15/ChatOffline/public/js/app.js:1>): logica del frontend y consumo del API.
- [public/sw.js](</c:/Users/xdjua/Documents/ING SISTEMAS Y COMPUTACION/SEMESTRE VIII/ELECTIVA III/SESION 15/ChatOffline/public/sw.js:1>): configuracion principal del Service Worker.
- [EVIDENCE.md](</c:/Users/xdjua/Documents/ING SISTEMAS Y COMPUTACION/SEMESTRE VIII/ELECTIVA III/SESION 15/ChatOffline/EVIDENCE.md:1>): documentacion de actividades implementadas y guia para capturas.

## Notas importantes

- Actualmente los mensajes del backend se almacenan en memoria del servidor.
- Al reiniciar el proceso de Node.js, los mensajes creados por API se pierden.
- PouchDB se usa para almacenamiento offline temporal en el navegador, no como base persistente principal del backend.

## Pruebas recomendadas

Puede probar los endpoints con Postman o Thunder Client:

1. `GET /api`
2. `POST /api` con datos validos
3. `POST /api` con datos invalidos
4. `DELETE /api/:id`

Tambien puede probar en navegador:

1. Abrir `http://localhost:3000`
2. Seleccionar un personaje
3. Enviar mensajes desde la interfaz
4. Ejecutar `enviarNuevoMensaje('thor', 'mensaje desde consola')` desde la consola
5. Simular modo offline desde DevTools
