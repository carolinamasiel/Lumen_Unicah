const express = require('express')

const {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
} = require('../controllers/gruposAdmin.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

router.use(autenticarAdministrador)

// Listar grupos
router.get('/', listar)

// Consultar un grupo
router.get('/:id', obtener)

// Crear grupo
router.post('/', crear)

// Actualizar grupo
router.put('/:id', actualizar)

// Activar o desactivar grupo
router.patch('/:id/estado', cambiarEstado)

module.exports = router