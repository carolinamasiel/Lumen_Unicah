
const {
  obtenerServicios
} = require('../services/servicios.service')

function listarServicios(req, res) {
  const servicios = obtenerServicios()

  res.json({
    estado: 'ok',
    total: servicios.length,
    servicios
  })
}

module.exports = { listarServicios }
