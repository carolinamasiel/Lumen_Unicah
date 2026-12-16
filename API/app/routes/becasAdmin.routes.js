const express = require('express')

const {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
} = require('../controllers/becasAdmin.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

router.use(autenticarAdministrador)

// Listar programas de becas
router.get('/', listar)

// Consultar una beca
router.get('/:id', obtener)

// Crear programa de beca
router.post('/', crear)

// Actualizar programa
router.put('/:id', actualizar)

// Activar o desactivar programa
router.patch('/:id/estado', cambiarEstado)

module.exports = router