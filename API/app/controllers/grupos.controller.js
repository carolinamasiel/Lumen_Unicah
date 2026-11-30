
const { obtenerGrupos } = require('../services/grupos.service')

function listarGrupos(req, res) {
  const grupos = obtenerGrupos()

  res.json({
    estado: 'ok',
    total: grupos.length,
    grupos
  })
}

module.exports = { listarGrupos }
