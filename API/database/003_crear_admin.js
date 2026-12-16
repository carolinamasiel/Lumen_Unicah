
require('dotenv').config()

const bcrypt = require('bcryptjs')
const pool = require('../app/config/database')

async function crearAdministrador() {
  const nombre = (process.env.LUMEN_ADMIN_NOMBRE || '').trim()
  const correo = (process.env.LUMEN_ADMIN_CORREO || '')
    .trim()
    .toLowerCase()

  const contrasena = process.env.LUMEN_ADMIN_PASSWORD || ''

  if (!nombre || nombre.length > 150) {
    throw new Error('Nombre no válido')
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
    correo.length > 150
  ) {
    throw new Error('Correo no válido')
  }

  if (
    contrasena.length < 12 ||
    Buffer.byteLength(contrasena, 'utf8') > 72
  ) {
    throw new Error(
      'La contraseña debe tener al menos 12 caracteres y máximo 72 bytes'
    )
  }

  // Verificar la base de datos
  const base = await pool.query(
    'SELECT current_database() AS nombre'
  )

  if (base.rows[0].nombre !== 'lumen') {
    throw new Error('Base de datos incorrecta')
  }

  // Buscar el rol administrativo
  const rol = await pool.query(`
    SELECT id_rol
    FROM roles
    WHERE nombre = $1 AND activo = TRUE
  `, ['administrador'])

  if (rol.rowCount === 0) {
    throw new Error('No existe el rol administrador activo')
  }

  // Proteger la contraseña mediante hash
  const contrasenaHash = await bcrypt.hash(contrasena, 12)

  // Registrar el administrador
  const resultado = await pool.query(`
    INSERT INTO usuarios (
      id_rol,
      nombre,
      correo,
      contrasena_hash,
      activo
    )
    VALUES ($1, $2, $3, $4, TRUE)
    ON CONFLICT DO NOTHING
    RETURNING id_usuario, nombre, correo, activo
  `, [
    rol.rows[0].id_rol,
    nombre,
    correo,
    contrasenaHash
  ])

  if (resultado.rowCount === 0) {
    throw new Error('El usuario ya existe')
  }

  console.log('Administrador creado correctamente')
  console.table(resultado.rows)
}

crearAdministrador()
  .catch(error => {
    console.error('Error:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
