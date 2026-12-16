
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../config/database')

async function iniciarSesion(correo, contrasena) {
  const correoNormalizado = correo.trim().toLowerCase()

  // Buscar al administrador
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
    WHERE LOWER(u.correo) = $1
      AND u.activo = TRUE
      AND r.activo = TRUE
      AND r.nombre = 'administrador'
  `, [correoNormalizado])

  if (resultado.rowCount === 0) {
    await bcrypt.hash(contrasena, 12)
    return null
  }

  const usuario = resultado.rows[0]

  // Verificar contraseña
  const contrasenaValida = await bcrypt.compare(
    contrasena,
    usuario.contrasena_hash
  )

  if (!contrasenaValida) {
    return null
  }

  // Verificar configuración JWT
  const secreto = process.env.JWT_SECRET

  if (!secreto || Buffer.byteLength(secreto) < 32) {
    throw new Error('Configuración JWT no válida')
  }

  // Generar token de acceso
  const token = jwt.sign(
    {
      sub: String(usuario.id_usuario)
    },
    secreto,
    {
      algorithm: 'HS256',
      expiresIn: '30m',
      issuer: 'lumen-api',
      audience: 'lumen-admin'
    }
  )

  // Devolver únicamente información permitida
  return {
    token,
    usuario: {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol
    }
  }
}

module.exports = { iniciarSesion }
