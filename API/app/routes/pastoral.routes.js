const express = require('express')

const {
  obtenerPastoral
} = require('../services/pastoral.service')

const router = express.Router()

router.get('/', async (req, res) => {

  try {

    const pastoral = await obtenerPastoral()

    return res.json({
      estado: 'ok',
      pastoral
    })

  } catch (error) {

    console.error(
      'Error al consultar Pastoral:',
      error.message
    )

    return res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible consultar la información de Pastoral.'
    })

  }

})

module.exports = router