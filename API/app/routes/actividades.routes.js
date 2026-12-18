
const express = require('express')

const {
  importar,
  listar,
  obtener,
  crear,
  actualizar,
  cancelar
} = require('../controllers/actividades.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

// Proteger todas las rutas administrativas
router.use(autenticarAdministrador)

// Listar actividades por período académico
router.get('/', listar)

// Consultar una actividad
router.get('/:id', obtener)

// Crear una actividad
router.post('/importar', importar)
router.post('/', crear)

// Actualizar una actividad
router.put('/:id', actualizar)

// Cancelar una actividad
router.patch('/:id/cancelar', cancelar)

module.exports = router
