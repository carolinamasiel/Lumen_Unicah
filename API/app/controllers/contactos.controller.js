
const { obtenerContactos } = require('../services/contactos.service')

function listarContactos(req, res) {
  const contactos = obtenerContactos()

  res.json({
    estado: 'ok',
    contactos,
    mensaje: 'Directorio de contactos preparado'
  })
}

module.exports = { listarContactos }
