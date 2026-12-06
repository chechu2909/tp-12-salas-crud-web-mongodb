const mongoose = require("mongoose");
const servicioReservas = require("../servicios/reservas");

const controladorReservas = {
  // ==========================================
  // CONTROLADORES PARA LA API JSON (/api/reservas)
  // ==========================================

  listarApi: async (req, res, next) => {
    try {
      const permitidos = ["sala", "orden", "pagina", "limite"];
      const clavesRecibidas = Object.keys(req.query);

      // Rechazar parámetros desconocidos (incluye ?select=..., ?sort=..., etc.)
      const hayDesconocidos = clavesRecibidas.some(
        (k) => !permitidos.includes(k),
      );
      if (hayDesconocidos) {
        return res
          .status(400)
          .json({ error: "Parámetro de consulta no permitido." });
      }

      // Rechazar parámetros repetidos (cuando llegan como arreglo)
      const hayRepetidos = clavesRecibidas.some((k) =>
        Array.isArray(req.query[k]),
      );
      if (hayRepetidos) {
        return res.status(400).json({ error: "Parámetro repetido." });
      }

      const { sala, orden, pagina, limite } = req.query;

      // Si llega sala, exigir texto no vacío tras recortar espacios
      if (sala !== undefined) {
        if (typeof sala !== "string" || sala.trim() === "") {
          return res
            .status(400)
            .json({ error: "El parámetro sala no puede estar vacío." });
        }
      }

      // Si llega orden, validar contra opciones permitidas
      const ordenesValidos = ["estudiante", "personas-asc", "personas-desc"];
      if (orden !== undefined) {
        if (typeof orden !== "string" || !ordenesValidos.includes(orden)) {
          return res
            .status(400)
            .json({ error: "Valor de orden no permitido." });
        }
      }

      // Validar pagina (entero entre 1 y 1000; por defecto 1)
      let paginaNum = 1;
      if (pagina !== undefined) {
        if (typeof pagina !== "string" || pagina.trim() === "") {
          return res.status(400).json({ error: "Parámetro pagina inválido." });
        }
        const n = Number(pagina);
        if (!Number.isInteger(n) || n < 1 || n > 1000) {
          return res
            .status(400)
            .json({ error: "Parámetro pagina fuera de rango (1 a 1000)." });
        }
        paginaNum = n;
      }

      // Validar limite (entero entre 1 y 20; por defecto 2)
      let limiteNum = 2;
      if (limite !== undefined) {
        if (typeof limite !== "string" || limite.trim() === "") {
          return res.status(400).json({ error: "Parámetro limite inválido." });
        }
        const n = Number(limite);
        if (!Number.isInteger(n) || n < 1 || n > 20) {
          return res
            .status(400)
            .json({ error: "Parámetro limite fuera de rango (1 a 20)." });
        }
        limiteNum = n;
      }

      const resultado = await servicioReservas.consultar({
        sala: sala !== undefined ? sala.trim() : undefined,
        orden: orden || "estudiante",
        pagina: paginaNum,
        limite: limiteNum,
      });

      return res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  },

  obtenerPorIdApi: async (req, res, next) => {
    try {
      const { id } = req.params;

      // Validar formato del ID de MongoDB
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID mal formado." });
      }

      const reserva = await servicioReservas.buscarPorId(id);
      if (!reserva) {
        return res.status(404).json({ error: "Recurso no encontrado." });
      }

      return res.status(200).json(reserva);
    } catch (error) {
      next(error);
    }
  },

  crearApi: async (req, res, next) => {
    try {
      // Verificar si el cuerpo está ausente o vacío
      if (!req.body || Object.keys(req.body).length === 0) {
        return res
          .status(400)
          .json({ error: "Cuerpo de la solicitud ausente o inválido." });
      }

      const nuevaReserva = await servicioReservas.crear(req.body);

      // Configurar cabecera Location y responder 201
      res.setHeader("Location", `/api/reservas/${nuevaReserva.id}`);
      return res.status(201).json(nuevaReserva);
    } catch (error) {
      // Si hay error de validación de Mongoose, devolver 400
      if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  },

  //  Reemplazo completo (PUT)
  actualizarTotalApi: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID mal formado." });
      }
      if (!req.body || Object.keys(req.body).length === 0) {
        return res
          .status(400)
          .json({ error: "Cuerpo de la solicitud ausente o inválido." });
      }

      const resultado = await servicioReservas.reemplazar(id, req.body);
      if (resultado.error) {
        return res.status(resultado.status).json({ error: resultado.error });
      }
      return res.status(200).json(resultado.data);
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  },

  //  Actualización parcial (PATCH)
  actualizarParcialApi: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID mal formado." });
      }
      if (!req.body || Object.keys(req.body).length === 0) {
        return res
          .status(400)
          .json({ error: "Cuerpo de la solicitud ausente o inválido." });
      }

      const resultado = await servicioReservas.actualizarParcial(id, req.body);
      if (resultado.error) {
        return res.status(resultado.status).json({ error: resultado.error });
      }
      return res.status(200).json(resultado.data);
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  },

  //  Eliminación física (DELETE)
  eliminarApi: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID mal formado." });
      }

      const resultado = await servicioReservas.eliminar(id);
      if (resultado.error) {
        return res.status(resultado.status).json({ error: resultado.error });
      }
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  },

  // ==========================================
  // CONTROLADORES PARA VISTAS HTML / FORMULARIOS
  // ==========================================

  inicioVista: async (req, res, next) => {
    try {
      return res.render("inicio");
    } catch (error) {
      next(error);
    }
  },

  listarVista: async (req, res, next) => {
    try {
      const reservas = await servicioReservas.listar();
      return res.render("reservas/lista", {
        reservas,
        seccion: "Listado de Reservas",
      });
    } catch (error) {
      next(error);
    }
  },

  // Muestra el detalle de una reserva específica en HTML
  detalleVista: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .render("no-encontrado", { error: "ID de reserva inválido" });
      }
      const reserva = await servicioReservas.buscarPorId(id);
      if (!reserva) {
        return res
          .status(404)
          .render("no-encontrado", { error: "Reserva no encontrada" });
      }
      return res.render("reservas/detalle", { reserva });
    } catch (error) {
      next(error);
    }
  },

  // Muestra el formulario vacío para crear una reserva
  mostrarFormulario: async (req, res, next) => {
    try {
      return res.render("reservas/nuevo", { valores: {}, error: null });
    } catch (error) {
      next(error);
    }
  },

  crearVista: async (req, res) => {
    try {
      await servicioReservas.crear(req.body);
      return res.redirect("/reservas"); // Redirige al listado tras crear con éxito
    } catch (error) {
      return res.status(400).render("reservas/nuevo", {
        error: error.message,
        valores: req.body,
      });
    }
  },

  // Mostrar formulario para editar una reserva existente
  mostrarFormularioEdicion: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .render("no-encontrado", { error: "ID de reserva inválido" });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res
          .status(404)
          .render("no-encontrado", { error: "Reserva no encontrada" });
      }

      return res.render("reservas/editar", {
        reserva,
        valores: reserva,
        error: null,
      });
    } catch (error) {
      next(error);
    }
  },

  // Recibir y guardar el reemplazo completo desde el formulario web
  actualizarVista: async (req, res, next) => {
    const { id } = req.params;
    const valores = req.body || {};

    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .render("no-encontrado", { error: "ID de reserva inválido" });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res
          .status(404)
          .render("no-encontrado", { error: "Reserva no encontrada" });
      }

      const permitidos = [
        "estudiante",
        "email",
        "sala",
        "fecha",
        "turno",
        "personas",
        "estado",
      ];

      const claves = Object.keys(valores);

      const camposCompletos = permitidos.every((campo) =>
        claves.includes(campo),
      );

      const soloPermitidos = claves.every((campo) =>
        permitidos.includes(campo),
      );

      const textosValidos = permitidos
        .filter((campo) => campo !== "personas")
        .every(
          (campo) =>
            typeof valores[campo] === "string" && valores[campo].trim() !== "",
        );

      const salasValidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
      const turnosValidos = ["Mañana", "Tarde", "Noche"];
      const estadosValidos = ["pendiente", "confirmada"];

      const personasNumero =
        typeof valores.personas === "string" && valores.personas.trim() !== ""
          ? Number(valores.personas)
          : NaN;

      const emailValido =
        typeof valores.email === "string" && valores.email.includes("@");

      const formularioValido =
        camposCompletos &&
        soloPermitidos &&
        textosValidos &&
        emailValido &&
        salasValidas.includes(valores.sala) &&
        turnosValidos.includes(valores.turno) &&
        estadosValidos.includes(valores.estado) &&
        Number.isInteger(personasNumero) &&
        personasNumero >= 1 &&
        personasNumero <= 6;

      // Guardar el contexto por si ocurre un error al actualizar
      res.locals.contextoEdicion = { id, valores };

      if (!formularioValido) {
        return res.status(400).render("reservas/editar", {
          reserva,
          valores,
          error:
            "Verificá los datos: todos los campos son obligatorios y deben ser válidos.",
        });
      }

      const datos = {
        estudiante: valores.estudiante.trim(),
        email: valores.email.trim(),
        sala: valores.sala,
        fecha: valores.fecha.trim(),
        turno: valores.turno,
        personas: personasNumero,
        estado: valores.estado,
      };

      const resultado = await servicioReservas.reemplazar(id, datos);

      if (resultado.error) {
        return res.status(resultado.status).render("reservas/editar", {
          reserva,
          valores,
          error: resultado.error,
        });
      }

      return res.redirect(303, `/reservas/${id}`);
    } catch (error) {
      if (error.name === "ValidationError") {
        const reserva = await servicioReservas.buscarPorId(id);

        return res.status(400).render("reservas/editar", {
          reserva,
          valores,
          error: "No se pudieron guardar los datos. Revisá los campos.",
        });
      }

      next(error);
    }
  },

  // Mostrar formulario para modificar únicamente el estado
  mostrarFormularioEstado: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).render("no-encontrado", {
          error: "ID de reserva inválido",
        });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          error: "Reserva no encontrada",
        });
      }

      return res.render("reservas/estado", {
        reserva,
        valores: { estado: reserva.estado },
        error: null,
      });
    } catch (error) {
      next(error);
    }
  },

  // Mostrar pantalla de confirmación de eliminación
  mostrarConfirmacionEliminar: async (req, res, next) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).render("no-encontrado", {
          error: "ID de reserva inválido",
        });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          error: "Reserva no encontrada",
        });
      }

      return res.render("reservas/eliminar", { reserva });
    } catch (error) {
      next(error);
    }
  },

  // Recibir el formulario y modificar únicamente el estado
  actualizarEstadoVista: async (req, res, next) => {
    const { id } = req.params;
    const valores = req.body || {};

    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).render("no-encontrado", {
          error: "ID de reserva inválido",
        });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          error: "Reserva no encontrada",
        });
      }

      // Guardar el contexto para los errores de validación
      res.locals.contextoEstado = { id, valores };

      const claves = Object.keys(valores);

      const formularioValido =
        claves.length === 1 &&
        claves[0] === "estado" &&
        typeof valores.estado === "string" &&
        ["pendiente", "confirmada"].includes(valores.estado);

      if (!formularioValido) {
        return res.status(400).render("reservas/estado", {
          reserva,
          valores: {
            estado: typeof valores.estado === "string" ? valores.estado : "",
          },
          error:
            "Debés enviar únicamente un estado válido: pendiente o confirmada.",
        });
      }

      // Actualizamos solamente el campo estado
      const resultado = await servicioReservas.actualizarParcial(id, {
        estado: valores.estado,
      });

      if (resultado.error) {
        return res.status(resultado.status).render("reservas/estado", {
          reserva,
          valores,
          error: resultado.error,
        });
      }

      return res.redirect(303, "/reservas");
    } catch (error) {
      if (error.name === "ValidationError") {
        const reserva = await servicioReservas.buscarPorId(id);

        if (!reserva) {
          return res.status(404).render("no-encontrado", {
            error: "Reserva no encontrada",
          });
        }

        return res.status(400).render("reservas/estado", {
          reserva,
          valores: {
            estado: typeof valores.estado === "string" ? valores.estado : "",
          },
          error: "No se pudo actualizar el estado. Revisá el valor enviado.",
        });
      }

      next(error);
    }
  },

  // Eliminar una reserva después de confirmar
  eliminarVista: async (req, res, next) => {
    const { id } = req.params;
    const valores = req.body || {};

    try {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).render("no-encontrado", {
          error: "ID de reserva inválido",
        });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          error: "Reserva no encontrada",
        });
      }

      res.locals.contextoEliminacion = { id, valores };

      const claves = Object.keys(valores);

      const formularioValido =
        claves.length === 1 &&
        claves[0] === "confirmar" &&
        typeof valores.confirmar === "string" &&
        valores.confirmar === "si";

      if (!formularioValido) {
        return res.status(400).render("reservas/eliminar", {
          reserva,
          error: "La solicitud no es válida. Debés confirmar la eliminación.",
        });
      }

      const resultado = await servicioReservas.eliminar(id);

      if (resultado.error) {
        return res.status(resultado.status).render("reservas/eliminar", {
          reserva,
          error: resultado.error,
        });
      }

      return res.redirect(303, "/reservas");
    } catch (error) {
      return next(error);
    }
  },

  estadoSistema: async (req, res, next) => {
    try {
      const total = await servicioReservas.contar();
      return res.render("estado", { total });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = controladorReservas;
