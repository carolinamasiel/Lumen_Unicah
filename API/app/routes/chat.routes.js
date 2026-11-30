
const express = require('express')
const { responderConIA } = require('../services/chat.service')

const router = express.Router()

router.post('/', async (req, res) => {
  try {
    const { mensaje, historial = [] } = req.body || {}

    if (
      typeof mensaje !== 'string' ||
      !mensaje.trim() ||
      mensaje.length > 2000
    ) {
      return res.status(400).json({
        error: 'El mensaje debe tener entre 1 y 2000 caracteres.'
      })
    }

    const respuesta = await responderConIA(
  mensaje.trim(),
  Array.isArray(historial) ? historial : []
)
    return res.json({
      estado: 'ok',
      respuesta
    })

  } catch (error) {
    console.error('Error de Gemini:', error)

    return res.status(502).json({
      error: 'No se pudo obtener una respuesta de Gemini.'
    })
  }
})

module.exports = router
