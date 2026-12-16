require('dotenv').config()

const fs = require('fs')
const path = require('path')
const pool = require('../app/config/database')

async function cargarDocumentos() {
  const ruta = path.resolve(
    __dirname,
    'archivos/solicitud-beca-unicah.docx'
  )

  const contenido = fs.readFileSync(ruta)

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
    VALUES ($1, $2, $3, $4, $5, $6, TRUE)
    ON CONFLICT (clave) DO NOTHING
  `, [
    'solicitud-beca-unicah',
    'Formulario de solicitud de beca',
    'Formulario institucional para solicitar una beca UNICAH.',
    'solicitud-beca-unicah.docx',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    contenido
  ])

  console.log('Documentos nuevos registrados:', resultado.rowCount)
}

cargarDocumentos()
  .catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())