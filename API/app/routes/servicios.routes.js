
const express = require('express')

const {
  listarServicios
} = require('../controllers/servicios.controller')

const router = express.Router()

router.get('/', listarServicios)

module.exports = router
