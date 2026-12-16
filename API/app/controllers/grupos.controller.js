const { obtenerGrupos } = require('../services/grupos.service')

async function listarGrupos(req, res) {

  try {

    const grupos = await obtenerGrupos()

    res.json({
      estado: 'ok',
      total: grupos.length,
      grupos
    })

  } catch (error) {

    console.error('Error al consultar grupos:', error.message)

    res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible consultar los grupos.'
    })
  }
}

module.exports = { listarGrupos }