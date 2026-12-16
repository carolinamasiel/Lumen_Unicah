
const express = require('express')
const { obtenerBienestar } = require('../services/bienestar.service')

const router = express.Router()

// GET /api/bienestar
router.get('/', async (req, res) => {
  try {
const bienestar = await obtenerBienestar()

    // No publicar teléfonos sin autorización
    const contacto = { ...bienestar.contacto }

    if (!contacto.telefonoPublicoAutorizado) {
      delete contacto.telefono
    }

    return res.json({
      estado: 'ok',
      bienestar: {
        ...bienestar,
        contacto
      }
    })
  } catch (error) {
    console.error('Error al obtener Bienestar:', error.message)

    return res.status(500).json({
      estado: 'error',
      error: 'No se pudo obtener la información de Bienestar.'
    })
  }
})

module.exports = router
