
const express = require('express')
const {
  obtenerCalendario
} = require('../services/calendario.service')

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const calendario = await obtenerCalendario()

    return res.json(calendario)

  } catch (error) {
    console.error(
      'Error al obtener el calendario:',
      error.message
    )

    return res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible cargar el calendario.'
    })
  }
})

module.exports = router
