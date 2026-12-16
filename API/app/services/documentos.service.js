const pool = require('../config/database')
const { randomUUID } = require('node:crypto')

const columnas = `
  id_documento,
  clave,
  nombre,
  descripcion,
  nombre_archivo,
  tipo_mime,
  OCTET_LENGTH(contenido) AS tamano,
  activo,
  fecha_creacion,
  fecha_actualizacion
`

// Documentos públicos
async function obtenerDocumentos() {
  const resultado = await pool.query(`
    SELECT ${columnas}
    FROM documentos
    WHERE activo = TRUE
    ORDER BY nombre
  `)

  return resultado.rows
}

// Todos los documentos para administración
async function obtenerDocumentosAdmin() {
  const resultado = await pool.query(`
    SELECT ${columnas}
    FROM documentos
    ORDER BY id_documento
  `)

  return resultado.rows
}

// Descargar documento público
async function obtenerDocumentoPublico(clave) {
  const resultado = await pool.query(`
    SELECT nombre_archivo, tipo_mime, contenido
    FROM documentos
    WHERE clave = $1 AND activo = TRUE
  `, [clave])

  return resultado.rows[0] || null
}

// Registrar documento
async function crearDocumento(datos) {
  const resultado = await pool.query(`
    INSERT INTO documentos (
      clave,
      nombre,
      descripcion,
      nombre_archivo,
      tipo_mime,
      contenido,
      activo
    )
    VALUES ($1, $2, $3, $4, $5, $6, FALSE)
    RETURNING ${columnas}
  `, [
    `documento-${randomUUID()}`,
    datos.nombre,
    datos.descripcion || null,
    datos.nombre_archivo,
    datos.tipo_mime,
    datos.contenido
  ])

  return resultado.rows[0]
}

// Editar información
async function actualizarDocumento(id, datos) {
  const resultado = await pool.query(`
    UPDATE documentos
    SET nombre = $2,
        descripcion = $3,
        fecha_actualizacion = NOW()
    WHERE id_documento = $1
    RETURNING ${columnas}
  `, [
    id,
    datos.nombre,
    datos.descripcion || null
  ])

  return resultado.rows[0] || null
}

// Reemplazar archivo conservando su enlace
async function reemplazarDocumento(id, datos) {
  const resultado = await pool.query(`
    UPDATE documentos
    SET nombre_archivo = $2,
        tipo_mime = $3,
        contenido = $4,
        fecha_actualizacion = NOW()
    WHERE id_documento = $1
    RETURNING ${columnas}
  `, [
    id,
    datos.nombre_archivo,
    datos.tipo_mime,
    datos.contenido
  ])

  return resultado.rows[0] || null
}

// Publicar u ocultar documento
async function cambiarEstadoDocumento(id, activo) {
  const resultado = await pool.query(`
    UPDATE documentos
    SET activo = $2,
        fecha_actualizacion = NOW()
    WHERE id_documento = $1
    RETURNING ${columnas}
  `, [id, activo])

  return resultado.rows[0] || null
}

module.exports = {
  obtenerDocumentos,
  obtenerDocumentosAdmin,
  obtenerDocumentoPublico,
  crearDocumento,
  actualizarDocumento,
  reemplazarDocumento,
  cambiarEstadoDocumento
}