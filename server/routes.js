// Routes.js - Modulo de rutas
var express = require('express');
var router = express.Router();

const mensajes = [
  {
    _id: '1',
    user: 'spiderman',
    mensaje: 'Hola Mundo'
  }
];

function nextId() {
  const maxId = mensajes.reduce(function (currentMax, mensaje) {
    const parsedId = Number(mensaje._id);

    if (Number.isNaN(parsedId)) {
      return currentMax;
    }

    return Math.max(currentMax, parsedId);
  }, 0);

  return String(maxId + 1);
}

function isEmptyField(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

// Get mensajes
router.get('/', function (req, res) {
  res.json(mensajes);
});

// Post mensaje
router.post('/', function (req, res) {
  const user = typeof req.body.user === 'string' ? req.body.user.trim() : '';
  const contenido = typeof req.body.mensaje === 'string' ? req.body.mensaje.trim() : '';

  if (isEmptyField(user) || isEmptyField(contenido)) {
    return res.status(400).json({
      ok: false,
      error: 'Los campos user y mensaje son obligatorios.'
    });
  }

  const mensaje = {
    _id: nextId(),
    mensaje: contenido,
    user: user
  };

  mensajes.push(mensaje);

  res.json({
    ok: true,
    mensaje: mensaje
  });
});

// Delete mensaje por id
router.delete('/:id', function (req, res) {
  const mensajeId = req.params.id;
  const mensajeIndex = mensajes.findIndex(function (mensaje) {
    return mensaje._id === mensajeId;
  });

  if (mensajeIndex === -1) {
    return res.status(404).json({
      ok: false,
      error: 'No existe un mensaje con el _id indicado.'
    });
  }

  const mensajeEliminado = mensajes.splice(mensajeIndex, 1)[0];

  return res.json({
    ok: true,
    mensaje: mensajeEliminado
  });
});

module.exports = router;
