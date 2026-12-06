const express = require("express");
const router = express.Router();
const controladorReservas = require("../controladores/reservas");

// ============================================
// RUTAS DE LA API JSON (/api/reservas)
// ============================================
router.get("/api/reservas", controladorReservas.listarApi);
router.get("/api/reservas/:id", controladorReservas.obtenerPorIdApi);
router.post("/api/reservas", controladorReservas.crearApi);

router.put("/api/reservas/:id", controladorReservas.actualizarTotalApi);
router.patch("/api/reservas/:id", controladorReservas.actualizarParcialApi);
router.delete("/api/reservas/:id", controladorReservas.eliminarApi);
// ==========================================
// RUTA DE VISTAS HTML Y FORMULARIOS
// ==========================================

// Vista principal / Inicio
router.get("/", controladorReservas.inicioVista);

// Vista para ver el listado completo de reservas
router.get("/reservas", controladorReservas.listarVista);

// Formulario para crear una reserva
router.get("/reservas/nueva", controladorReservas.mostrarFormulario);

// Formulario para editar todos los datos
router.get(
  "/reservas/:id/editar",
  controladorReservas.mostrarFormularioEdicion,
);

// Formulario para modificar únicamente el estado
router.get("/reservas/:id/estado", controladorReservas.mostrarFormularioEstado);
router.post("/reservas/:id/estado", controladorReservas.actualizarEstadoVista);

// Pantalla y confirmación de eliminación
router.get(
  "/reservas/:id/eliminar",
  controladorReservas.mostrarConfirmacionEliminar,
);
router.post("/reservas/:id/eliminar", controladorReservas.eliminarVista);

// Vista de detalle: debe quedar después de las rutas específicas
router.get("/reservas/:id", controladorReservas.detalleVista);

// Recibir el formulario y reemplazar todos los datos
router.post("/reservas/:id/editar", controladorReservas.actualizarVista);

// Crear una nueva reserva
router.post("/reservas", controladorReservas.crearVista);

// Vista de estado del sistema o de la API (enlace "Estado API")
router.get("/estado", controladorReservas.estadoSistema);

module.exports = router;
