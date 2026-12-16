const documentos = require('../services/documentos.service')

const MAXIMO_ARCHIVO = 10 * 1024 * 1024

class ErrorSolicitud extends Error {
  constructor(mensaje, status = 400) {
    super(mensaje)
    this.status = status
  }
}

function validarId(valor) {
  const id = Number(valor)

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    throw new ErrorSolicitud('Identificador no válido.')
  }

  return id
}

function validarInformacion(datos) {
  const nombre = datos?.nombre
  const descripcion = datos?.descripcion ?? ''

  if (
    typeof nombre !== 'string' ||
    !nombre.trim() ||
    nombre.trim().length > 200
  ) {
    throw new ErrorSolicitud('Ingresa un nombre válido.')
  }

  if (
    typeof descripcion !== 'string' ||
    descripcion.length > 500
  ) {
    throw new ErrorSolicitud(
      'La descripción no debe superar los 500 caracteres.'
    )
  }

  return {
    nombre: nombre.trim(),
    descripcion: descripcion.trim()
  }
}

function validarArchivo(req) {
  const nombre = req.query.nombre_archivo
  const contenido = req.body

  if (
    typeof nombre !== 'string' ||
    !nombre.trim() ||
    nombre.length > 255 ||
    /[\\/\x00-\x1F\x7F]/.test(nombre)
  ) {
    throw new ErrorSolicitud('Nombre de archivo no válido.')
  }

  if (!Buffer.isBuffer(contenido) || !contenido.length) {
    throw new ErrorSolicitud('Debes seleccionar un archivo.')
  }

  if (contenido.length > MAXIMO_ARCHIVO) {
    throw new ErrorSolicitud(
      'El archivo no debe superar los 10 MB.',
      413
    )
  }

  const extension = nombre.split('.').pop().toLowerCase()

  let tipoMime

  if (extension === 'pdf') {
    if (contenido.subarray(0, 5).toString() !== '%PDF-') {
      throw new ErrorSolicitud('El archivo no parece ser un PDF válido.')
    }

    tipoMime = 'application/pdf'

  } else if (extension === 'docx') {

    const firmaZip = Buffer.from([0x50, 0x4B, 0x03, 0x04])

    if (
      !contenido.subarray(0, 4).equals(firmaZip) ||
      !contenido.includes(Buffer.from('word/document.xml')) ||
      !contenido.includes(Buffer.from('[Content_Types].xml')) ||
      contenido.includes(Buffer.from('vbaProject.bin'))
    ) {
      throw new ErrorSolicitud('El archivo no parece ser un DOCX válido.')
    }

    tipoMime =
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

  } else {
    throw new ErrorSolicitud(
      'Solo se permiten archivos PDF y DOCX.'
    )
  }

  return {
    nombre_archivo: nombre.trim(),
    tipo_mime: tipoMime,
    contenido
  }
}

function manejarError(res, error) {
  if (error instanceof ErrorSolicitud) {
    return res.status(error.status).json({
      estado: 'error',
      mensaje: error.message
    })
  }

  console.error('Error en documentos:', error.message)

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

// Listado público
async function listarPublicos(req, res) {
  try {
    const resultado = await documentos.obtenerDocumentos()

    return res.json({
      estado: 'ok',
      documentos: resultado
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

// Listado administrativo
async function listarAdmin(req, res) {
  try {
    const resultado = await documentos.obtenerDocumentosAdmin()

    return res.json({
      estado: 'ok',
      documentos: resultado
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

// Descargar documento activo
async function descargar(req, res) {
  try {
    const archivo = await documentos.obtenerDocumentoPublico(
      req.params.clave
    )

    if (!archivo) {
      throw new ErrorSolicitud(
        'Documento no disponible.',
        404
      )
    }

    res.attachment(archivo.nombre_archivo)
    res.set('Content-Type', archivo.tipo_mime)
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Cache-Control', 'no-store')

    return res.send(archivo.contenido)

  } catch (error) {
    return manejarError(res, error)
  }
}

// Crear documento
async function crear(req, res) {
  try {
    const informacion = validarInformacion(req.query)
    const archivo = validarArchivo(req)

    const documento = await documentos.crearDocumento({
      ...informacion,
      ...archivo
    })

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Documento registrado correctamente.',
      documento
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

// Actualizar información
async function actualizar(req, res) {
  try {
    const id = validarId(req.params.id)
    const informacion = validarInformacion(req.body)

    const documento = await documentos.actualizarDocumento(
      id,
      informacion
    )

    if (!documento) {
      throw new ErrorSolicitud('Documento no encontrado.', 404)
    }

    return res.json({
      estado: 'ok',
      documento
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

// Reemplazar archivo
async function reemplazar(req, res) {
  try {
    const id = validarId(req.params.id)
    const archivo = validarArchivo(req)

    const documento = await documentos.reemplazarDocumento(
      id,
      archivo
    )

    if (!documento) {
      throw new ErrorSolicitud('Documento no encontrado.', 404)
    }

    return res.json({
      estado: 'ok',
      documento
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

// Publicar u ocultar documento
async function cambiarEstado(req, res) {
  try {
    const id = validarId(req.params.id)
    const activo = req.body?.activo

    if (typeof activo !== 'boolean') {
      throw new ErrorSolicitud('Estado no válido.')
    }

    const documento = await documentos.cambiarEstadoDocumento(
      id,
      activo
    )

    if (!documento) {
      throw new ErrorSolicitud('Documento no encontrado.', 404)
    }

    return res.json({
      estado: 'ok',
      documento
    })
  } catch (error) {
    return manejarError(res, error)
  }
}

module.exports = {
  listarPublicos,
  listarAdmin,
  descargar,
  crear,
  actualizar,
  reemplazar,
  cambiarEstado
}