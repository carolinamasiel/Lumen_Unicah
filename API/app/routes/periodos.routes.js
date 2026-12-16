
const express = require('express')

const {
  listar,
  obtener,
  crear,
  actualizar,
  activar
} = require('../controllers/periodos.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

// Proteger todas las rutas del módulo
router.use(autenticarAdministrador)

// Listar períodos académicos
router.get('/', listar)

// Consultar un período específico
router.get('/:id', obtener)

// Crear un período académico
router.post('/', crear)

// Actualizar un período académico
router.put('/:id', actualizar)

// Activar un período académico
router.patch('/:id/activar', activar)

module.exports = router
