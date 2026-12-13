
const express = require('express')
const { obtenerCalendario } = require('../services/calendario.service')

const router = express.Router()

router.get('/', (req, res) => {
  res.json(obtenerCalendario())
})

module.exports = router
