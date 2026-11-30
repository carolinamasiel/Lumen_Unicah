
const express = require('express')
const { listarContactos } = require('../controllers/contactos.controller')

const router = express.Router()

router.get('/', listarContactos)

module.exports = router
