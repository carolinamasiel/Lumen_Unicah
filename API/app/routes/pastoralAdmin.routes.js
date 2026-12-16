const express = require('express')

const {
  obtener,
  actualizarInformacion,
  obtenerServicio,
  crearServicio,
  actualizarServicio,
  cambiarEstado
} = require('../controllers/pastoralAdmin.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

router.use(autenticarAdministrador)

// Información general y servicios
router.get('/', obtener)

// Actualizar información institucional
router.put('/informacion', actualizarInformacion)

// Consultar servicio
router.get('/servicios/:id', obtenerServicio)

// Crear servicio
router.post('/servicios', crearServicio)

// Actualizar servicio
router.put('/servicios/:id', actualizarServicio)

// Activar o desactivar servicio
router.patch('/servicios/:id/estado', cambiarEstado)

module.exports = router