
const express = require('express')
const { listarGrupos } = require('../controllers/grupos.controller')

const router = express.Router()

router.get('/', listarGrupos)

module.exports = router
