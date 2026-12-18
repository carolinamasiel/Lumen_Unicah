
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { createHmac } = require('node:crypto')
const pool = require('../config/database')

function versionSesion(usuario, secreto) {
  return createHmac('sha256', secreto)
    .update(JSON.stringify([
      'lumen-credenciales-v1',
      usuario.id_usuario,
      usuario.correo.toLowerCase(),
      usuario.contrasena_hash
    ]))
    .digest('hex')
}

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
      sub: String(usuario.id_usuario),
      v: versionSesion(usuario, secreto)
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


async function actualizarCuenta(idUsuario, datos) {
  const consulta = await pool.query(`
    SELECT u.id_usuario, u.correo, u.contrasena_hash
    FROM usuarios u
    INNER JOIN roles r ON u.id_rol = r.id_rol
    WHERE u.id_usuario = $1
      AND u.activo = TRUE
      AND r.activo = TRUE
      AND r.nombre = 'administrador'
  `, [idUsuario])

  const actual = consulta.rows[0]

  if (!actual || !await bcrypt.compare(
    datos.contrasena_actual,
    actual.contrasena_hash
  )) {
    return { error: 'contrasena_incorrecta' }
  }

  const correo = datos.correo.trim().toLowerCase()
  const hash = datos.nueva_contrasena
    ? await bcrypt.hash(datos.nueva_contrasena, 12)
    : actual.contrasena_hash

  const conexion = await pool.connect()

  try {
    await conexion.query('BEGIN')
    await conexion.query("SET LOCAL lock_timeout = '5s'")
    await conexion.query(
      'LOCK TABLE usuarios IN SHARE ROW EXCLUSIVE MODE'
    )

    const duplicado = await conexion.query(`
      SELECT id_usuario
      FROM usuarios
      WHERE LOWER(correo) = $1 AND id_usuario <> $2
    `, [correo, idUsuario])

    if (duplicado.rowCount) {
      await conexion.query('ROLLBACK')
      return { error: 'correo_en_uso' }
    }

    const resultado = await conexion.query(`
      UPDATE usuarios u
      SET nombre = $1,
          correo = $2,
          contrasena_hash = $3
      FROM roles r
      WHERE u.id_usuario = $4
        AND u.contrasena_hash = $5
        AND u.correo = $6
        AND u.activo = TRUE
        AND r.id_rol = u.id_rol
        AND r.activo = TRUE
        AND r.nombre = 'administrador'
      RETURNING u.id_usuario, u.nombre, u.correo,
                r.nombre AS rol
    `, [
      datos.nombre.trim(),
      correo,
      hash,
      idUsuario,
      actual.contrasena_hash,
      actual.correo
    ])

    if (!resultado.rowCount) {
      await conexion.query('ROLLBACK')
      return { error: 'conflicto' }
    }

    await conexion.query('COMMIT')

    return {
      usuario: resultado.rows[0],
      reiniciarSesion:
        correo !== actual.correo.toLowerCase() ||
        Boolean(datos.nueva_contrasena)
    }

  } catch (error) {
    await conexion.query('ROLLBACK')
    throw error
  } finally {
    conexion.release()
  }
}

module.exports = {
  iniciarSesion,
  actualizarCuenta,
  versionSesion
}

