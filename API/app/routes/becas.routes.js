
const express = require('express')
const { obtenerBecas } = require('../services/becas.service')

const router = express.Router()

// GET /api/becas
router.get('/', (req, res) => {
  try {
    const becas = obtenerBecas()

    return res.json({
      estado: 'ok',
      becas,
      aviso: 'Información preliminar. Confirmar condiciones y vigencia con Bienestar Universitario.'
    })
  } catch (error) {
    console.error('Error al obtener becas:', error.message)

    return res.status(500).json({
      estado: 'error',
      error: 'No se pudo obtener la información de becas.'
    })
  }
})

module.exports = router
