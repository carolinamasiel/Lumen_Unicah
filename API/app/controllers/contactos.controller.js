const { obtenerContactos } = require('../services/contactos.service')

async function listarContactos(req, res) {

  try {

    const contactos = await obtenerContactos()

    res.json({
      estado: 'ok',
      contactos,
      mensaje: 'Directorio de contactos preparado'
    })

  } catch (error) {

    console.error(
      'Error al consultar contactos:',
      error.message
    )

    res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible consultar el directorio de contactos.'
    })

  }
}

module.exports = { listarContactos }