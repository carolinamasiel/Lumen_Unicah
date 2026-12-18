
const jwt = require('jsonwebtoken')
const pool = require('../config/database')
const { versionSesion } = require('../services/auth.service')

async function autenticarAdministrador(req, res, next) {
  res.set('Cache-Control', 'no-store')

  const autorizacion = req.headers.authorization || ''

  const coincidencia = autorizacion.match(
    /^Bearer ([^\s]+)$/i
  )

  if (!coincidencia) {
    return res.status(401).json({
      estado: 'error',
      mensaje: 'Debes iniciar sesión.'
    })
  }

  const token = coincidencia[1]
  const secreto = process.env.JWT_SECRET

  if (!secreto || Buffer.byteLength(secreto) < 32) {
    return res.status(500).json({
      estado: 'error',
      mensaje: 'Error de configuración del servidor.'
    })
  }

  let datos

  // Verificar autenticidad y vencimiento del token
  try {
    datos = jwt.verify(token, secreto, {
      algorithms: ['HS256'],
      issuer: 'lumen-api',
      audience: 'lumen-admin'
    })

  } catch (error) {
    return res.status(401).json({
      estado: 'error',
      mensaje: 'Sesión inválida o expirada.'
    })
  }

  const idUsuario = Number(datos.sub)

  if (
    !Number.isSafeInteger(idUsuario) ||
    idUsuario <= 0 ||
    idUsuario > 2147483647
  ) {
    return res.status(401).json({
      estado: 'error',
      mensaje: 'Sesión inválida.'
    })
  }

  // Comprobar usuario y permisos en PostgreSQL
  try {
    const resultado = await pool.query(`
      SELECT
        u.id_usuario,
        u.nombre,
        u.correo,
        u.contrasena_hash,
        r.nombre AS rol
      FROM usuarios u
      INNER JOIN roles r
        ON u.id_rol = r.id_rol
      WHERE u.id_usuario = $1
        AND u.activo = TRUE
        AND r.activo = TRUE
        AND r.nombre = 'administrador'
    `, [idUsuario])

    if (resultado.rowCount === 0) {
      return res.status(403).json({
        estado: 'error',
        mensaje: 'No tienes permisos de administrador.'
      })
    }

    const registro = resultado.rows[0]

    if (datos.v !== versionSesion(registro, secreto)) {
      return res.status(401).json({
        estado: 'error',
        mensaje: 'Debes iniciar sesión nuevamente.'
      })
    }

    req.usuario = {
      id_usuario: registro.id_usuario,
      nombre: registro.nombre,
      correo: registro.correo,
      rol: registro.rol
    }

    return next()

  } catch (error) {
    console.error(
      'Error al verificar permisos:',
      error.name
    )

    return res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible verificar la sesión.'
    })
  }
}

module.exports = { autenticarAdministrador }
