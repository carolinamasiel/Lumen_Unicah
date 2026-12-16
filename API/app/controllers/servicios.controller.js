const {
  obtenerServicios
} = require('../services/servicios.service')

async function listarServicios(req, res) {

  try {

    const servicios = await obtenerServicios()

    res.json({
      estado: 'ok',
      total: servicios.length,
      servicios
    })

  } catch (error) {

    console.error(
      'Error al consultar servicios:',
      error.message
    )

    res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible consultar los servicios.'
    })

  }
}

module.exports = { listarServicios }