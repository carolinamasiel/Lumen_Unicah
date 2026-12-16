const express = require('express')

const {
  listarPublicos,
  descargar
} = require('../controllers/documentos.controller')

const router = express.Router()

router.get('/', listarPublicos)

router.get('/:clave/descargar', descargar)

module.exports = router