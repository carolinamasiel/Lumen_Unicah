const express = require('express')

const {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
} = require('../controllers/actividadesSemanales.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

// Proteger todas las rutas administrativas
router.use(autenticarAdministrador)

// Listar actividades semanales
router.get('/', listar)

// Consultar una actividad semanal
router.get('/:id', obtener)

// Crear una actividad semanal
router.post('/', crear)

// Actualizar una actividad semanal
router.put('/:id', actualizar)

// Activar o desactivar una actividad semanal
router.patch('/:id/estado', cambiarEstado)

module.exports = router