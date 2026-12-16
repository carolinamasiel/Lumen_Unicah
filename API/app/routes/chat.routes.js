
const express = require('express')

const { responderConIA } = require('../services/chat.service')
const { responderConRespaldo } = require('../services/respaldo.service')

const router = express.Router()

router.post('/', async (req, res) => {
  const { mensaje, historial = [] } = req.body || {}

  // 1. Validar el mensaje
  if (
    typeof mensaje !== 'string' ||
    !mensaje.trim() ||
    mensaje.length > 2000
  ) {
    return res.status(400).json({
      estado: 'error',
      error: 'El mensaje debe tener entre 1 y 2000 caracteres.'
    })
  }

  // 2. Validar el historial
  if (!Array.isArray(historial)) {
    return res.status(400).json({
      estado: 'error',
      error: 'El historial debe ser una lista.'
    })
  }

  // 3. Limitar el historial a los últimos seis mensajes válidos
  const historialSeguro = historial
    .slice(-6)
    .filter(item =>
      item &&
      ['user', 'model'].includes(item.role) &&
      typeof item.text === 'string' &&
      item.text.trim()
    )
    .map(item => ({
      role: item.role,
      text: item.text.slice(0, 1500)
    }))

  try {
    // 4. Consultar Gemini como opción principal
    const respuesta = await responderConIA(
      mensaje.trim(),
      historialSeguro
    )

    return res.json({
      estado: 'ok',
      modo: 'ia',
      respuesta
    })

  } catch (error) {
    console.error('Gemini no disponible:', error.message)

    // 5. Activar el respaldo si Gemini falla
    try {
      const respuesta = await responderConRespaldo(
        mensaje.trim(),
        historialSeguro
      )

      return res.json({
        estado: 'ok',
        modo: 'respaldo',
        respuesta
      })

    } catch (errorRespaldo) {
      console.error('Error del respaldo:', errorRespaldo.message)

      return res.status(500).json({
        estado: 'error',
        error: 'No fue posible generar una respuesta.'
      })
    }
  }
})

module.exports = router
