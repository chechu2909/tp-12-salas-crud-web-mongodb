# TP 12 – Cambio parcial y eliminación de reservas

## Descripción del proyecto

Este proyecto consiste en una aplicación web desarrollada con Node.js y Express que permite administrar reservas de salas mediante una interfaz web y una API REST, utilizando MongoDB Atlas como base de datos.

En esta duodécima entrega se incorporan nuevas funcionalidades para la administración de reservas:

- Actualización parcial del estado de una reserva desde la interfaz web.
- Actualización parcial mediante el método HTTP PATCH.
- Confirmación y eliminación de reservas desde la interfaz web.
- Eliminación de reservas mediante el método HTTP DELETE.
- Validaciones para evitar modificaciones o eliminaciones no autorizadas por las reglas del sistema.

Se mantienen las funcionalidades desarrolladas en el TP11, incluyendo el registro, consulta, listado y reemplazo completo de reservas.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- EJS (motor de plantillas)
- HTML y CSS
- JavaScript
- Bruno para pruebas de API
- Git y GitHub

## Funcionalidades

### 1. Gestión de reservas desde la web

- Visualización del listado de reservas.
- Consulta del detalle de cada reserva.
- Registro de nuevas reservas.
- Edición completa de una reserva existente.
- Modificación parcial del estado de una reserva.
- Pantalla de confirmación antes de eliminar una reserva.
- Cancelación de las operaciones sin guardar cambios ni eliminar registros.

### 2. Actualización parcial del estado

Se incorpora un formulario específico para modificar únicamente el estado de una reserva.

Los estados permitidos son:

- `pendiente`
- `confirmada`

La actualización desde la web se realiza mediante:

`POST /reservas/:id/estado`

El sistema recibe exclusivamente el campo `estado` y utiliza el servicio de actualización parcial, sin modificar los demás datos de la reserva.

Desde la API REST se implementa:

`PATCH /api/reservas/:id`

El servicio permite actualizar los campos parciales admitidos: `personas` y `estado`.

Se utiliza una actualización mediante `$set`, con validaciones activadas y sin permitir la creación de registros inexistentes (upsert).

### 3. Eliminación de reservas desde la web

Se incorpora una pantalla de confirmación que muestra los datos principales de la reserva antes de eliminarla.

La operación se divide en dos etapas:

- GET `/reservas/:id/eliminar`: muestra la pantalla de confirmación sin modificar la base de datos.
- POST `/reservas/:id/eliminar`: procesa la solicitud de eliminación.

Para confirmar la operación, el formulario envía el campo `confirmar` con el valor `si`.

Si la confirmación no es válida o se reciben campos adicionales, la solicitud es rechazada.

Cuando la eliminación se realiza correctamente, el sistema redirige al listado de reservas mediante HTTP 303.

La API REST también permite eliminar registros mediante:

`DELETE /api/reservas/:id`

### 4. Edición y reemplazo completo

Se conserva la funcionalidad desarrollada en el TP11.

La edición completa desde la web utiliza:

`POST /reservas/:id/editar`

La API REST utiliza:

`PUT /api/reservas/:id`

Los campos que se pueden modificar son:

1. Nombre del estudiante.
2. Correo electrónico.
3. Sala reservada.
4. Fecha.
5. Turno.
6. Cantidad de personas.
7. Estado de la reserva.

## Validaciones y manejo de errores

El sistema incorpora validaciones para proteger la integridad de los datos.

Entre ellas:

- Verificación del formato del identificador de la reserva.
- Comprobación de la existencia del registro antes de modificarlo o eliminarlo.
- Validación de los estados permitidos.
- Rechazo de solicitudes con campos vacíos, desconocidos o adicionales cuando la operación exige campos específicos.
- Rechazo de solicitudes con campos duplicados.
- Validación de los datos mediante Mongoose.
- Conservación de los datos originales cuando una actualización es rechazada.
- Prevención de la eliminación cuando la confirmación no es válida.

### Respuestas HTTP relevantes

| Código | Descripción |
|---|---|
| 200 | Operación realizada correctamente. |
| 201 | Reserva creada correctamente. |
| 204 | Reserva eliminada correctamente mediante API, sin contenido de respuesta. |
| 303 | Redirección después de una operación web exitosa. |
| 400 | Solicitud inválida o identificador con formato incorrecto. |
| 404 | Reserva inexistente o no encontrada. |

## Rutas principales

### Interfaz web

| Método | Ruta | Función |
|---|---|---|
| GET | `/` | Página de inicio. |
| GET | `/reservas` | Listado de reservas. |
| GET | `/reservas/nueva` | Formulario de nueva reserva. |
| POST | `/reservas` | Registrar una reserva. |
| GET | `/reservas/:id` | Ver detalle de una reserva. |
| GET | `/reservas/:id/editar` | Mostrar formulario de edición completa. |
| POST | `/reservas/:id/editar` | Reemplazar completamente una reserva. |
| GET | `/reservas/:id/estado` | Mostrar formulario de cambio de estado. |
| POST | `/reservas/:id/estado` | Actualizar únicamente el estado. |
| GET | `/reservas/:id/eliminar` | Mostrar confirmación de eliminación. |
| POST | `/reservas/:id/eliminar` | Confirmar y eliminar una reserva. |

### API REST

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/reservas` | Listar reservas. |
| GET | `/api/reservas/:id` | Consultar una reserva. |
| POST | `/api/reservas` | Crear una reserva. |
| PUT | `/api/reservas/:id` | Reemplazar completamente una reserva. |
| PATCH | `/api/reservas/:id` | Actualizar parcialmente una reserva. |
| DELETE | `/api/reservas/:id` | Eliminar una reserva. |

## Base de datos

Se utiliza MongoDB Atlas.

Configuración del proyecto:

- Base de datos: `reservas_salas_u12`
- Colección: `reservas`

La conexión se realiza mediante variables de entorno.

El proyecto utiliza una base de datos independiente de la correspondiente al TP11, permitiendo conservar ambos trabajos prácticos por separado.

## Instalación y ejecución

### 1. Clonar el repositorio

Una vez publicado el proyecto en GitHub, ejecutar:

```bash
git clone URL_DEL_REPOSITORIO
```

Ingresar a la carpeta:

```bash
cd tp-12-salas-crud-web-mongodb
```

### 2. Instalar dependencias

```bash
npm ci
```

### 3. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Completar las variables con los datos de conexión correspondientes a MongoDB Atlas.

**Importante:** el archivo `.env` contiene información privada y no debe publicarse en GitHub.

### 4. Comprobar la conexión con MongoDB

```bash
node --env-file=.env scripts/conexion.js
```

El script establece la conexión con MongoDB Atlas, informa el resultado y cierra la conexión al finalizar.

### 5. Ejecutar las verificaciones

```bash
npm run check
```

Este comando ejecuta las verificaciones de formato mediante Prettier y el análisis estático mediante ESLint.

### 6. Iniciar el servidor

```bash
node --env-file=.env src/index.js
```

Una vez iniciado, acceder desde el navegador a:

`http://localhost:3000`

## Pruebas realizadas

Se realizaron pruebas funcionales desde el navegador y mediante Bruno.

| Prueba | Resultado |
|---|---|
| Registro de nuevas reservas | Correcto |
| Listado y consulta de reservas | Correcto |
| Edición completa mediante PUT | Correcto |
| Edición completa desde la web | Correcto |
| Actualización parcial mediante PATCH | Correcto |
| Actualización parcial desde la web | Correcto |
| Rechazo de estados inválidos | Correcto |
| Rechazo de campos adicionales y duplicados | Correcto |
| Verificación de que los datos no cambien ante solicitudes inválidas | Correcto |
| Cancelación del cambio de estado sin guardar | Correcto |
| Visualización de la confirmación de eliminación | Correcto |
| Cancelación de la eliminación sin borrar el registro | Correcto |
| Rechazo de confirmaciones de eliminación inválidas | Correcto |
| Eliminación mediante la interfaz web | Correcto |
| Eliminación mediante API DELETE | Correcto |
| Respuesta 404 al consultar registros eliminados | Correcto |
| Persistencia de los cambios después de reiniciar el servidor | Correcto |
| Verificación de formato y código mediante `npm run check` | Correcto |

También se comprobó que las actualizaciones parciales conservan el identificador y los demás campos de la reserva, y que las operaciones realizadas desde la web y desde la API trabajan sobre la misma base de datos.

## Estructura general del proyecto

```text
tp-12-salas-crud-web-mongodb/
│
├── scripts/
│   ├── conexion.js
│   ├── crear-reserva.js
│   └── listar-reservas.js
│
├── src/
│   ├── config/
│   ├── controladores/
│   ├── middleware/
│   ├── modelos/
│   ├── rutas/
│   ├── servicios/
│   ├── app.js
│   └── index.js
│
├── views/
│   └── reservas/
│       ├── detalle.ejs
│       ├── nuevo.ejs
│       ├── editar.ejs
│       ├── estado.ejs
│       ├── eliminar.ejs
│       └── ...
│
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
├── package-lock.json
└── README.md
```

El archivo `.env` se crea localmente y no se incluye en el repositorio.

## Consideraciones de seguridad e integridad

- Las credenciales de MongoDB se administran mediante variables de entorno.
- El archivo `.env` está excluido del repositorio mediante `.gitignore`.
- El archivo `.env.example` sirve como referencia de configuración y no debe contener credenciales reales.
- Las operaciones parciales aceptan únicamente los campos permitidos.
- Las operaciones de eliminación requieren confirmación explícita.
- No se permite crear registros inexistentes mediante actualizaciones parciales.
- Se verifica la existencia de cada reserva antes de realizar las operaciones correspondientes.

## Conclusión

En este trabajo práctico se incorporaron las operaciones de actualización parcial y eliminación de reservas, tanto desde la interfaz web como desde la API REST.

Se mantuvieron las funcionalidades desarrolladas en el TP11 y se verificó la correcta integración con MongoDB Atlas.

Las pruebas permitieron comprobar las validaciones, el manejo de errores, la conservación de los datos, la eliminación de registros y la persistencia de los cambios después de reiniciar el servidor.

De esta manera, la aplicación amplía sus capacidades de administración de reservas, manteniendo la coherencia e integridad de la información.