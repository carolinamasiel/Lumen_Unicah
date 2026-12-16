const { z } = require('zod')
const servicio = require('../services/grupos.service')

const campoOpcional = z.string()
  .trim()
  .max(250)
  .nullable()
  .optional()
  .transform(valor => valor || null)

const enlaceOpcional = z.string()
  .trim()
  .max(2048)
  .refine(valor => {

    if (!valor) return true

    try {

      const url = new URL(valor)

      return (
        url.protocol === 'https:' &&
        Boolean(url.hostname) &&
        !url.username &&
        !url.password
      )

    } catch {
      return false
    }

  }, 'El enlace debe ser una dirección HTTPS válida.')
  .nullable()
  .optional()
  .transform(valor => valor || null)

const esquemaGrupo = z.object({

  nombre: z.string().trim().min(3).max(250),

  area: z.enum(['Pastoral', 'Bienestar']),

  descripcion: z.string().trim().min(3).max(5000),

  horario: campoOpcional,

  lugar: campoOpcional,

  encargado: campoOpcional,

  inscripcion: enlaceOpcional

})

const esquemaEstado = z.object({
  activo: z.boolean()
})

function validarId(valor) {

  if (
    typeof valor !== 'string' ||
    !/^\d+$/.test(valor)
  ) {
    return null
  }

  const id = Number(valor)

  return Number.isInteger(id) &&
    id > 0 &&
    id <= 2147483647
    ? id
    : null
}

function responderError(res, error) {

  console.error('Error al gestionar grupos:', error.message)

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

// Listar todos los grupos

async function listar(req, res) {

  try {

    const grupos = await servicio.listarGruposAdmin()

    return res.json({
      estado: 'ok',
      grupos
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Consultar un grupo

async function obtener(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })
    }

    const grupo = await servicio.obtenerGrupoPorId(id)

    if (!grupo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Grupo no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      grupo
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Crear nuevo grupo

async function crear(req, res) {

  try {

    const validacion = esquemaGrupo.safeParse(req.body)

    if (!validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Revisa los datos y el enlace de inscripción.',
        errores: validacion.error.issues
      })
    }

    const grupo = await servicio.crearGrupo(validacion.data)

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Grupo registrado correctamente.',
      grupo
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Actualizar grupo

async function actualizar(req, res) {

  try {

    const id = validarId(req.params.id)

    const validacion = esquemaGrupo.safeParse(req.body)

    if (!id || !validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Revisa los datos del grupo.'
      })
    }

    const grupo = await servicio.actualizarGrupo(
      id,
      validacion.data
    )

    if (!grupo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Grupo no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      mensaje: 'Grupo actualizado correctamente.',
      grupo
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Activar o desactivar grupo

async function cambiarEstado(req, res) {

  try {

    const id = validarId(req.params.id)

    const validacion = esquemaEstado.safeParse(req.body)

    if (!id || !validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador o estado inválido.'
      })
    }

    const grupo = await servicio.cambiarEstadoGrupo(
      id,
      validacion.data.activo
    )

    if (!grupo) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Grupo no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      mensaje: grupo.activo
        ? 'Grupo activado correctamente.'
        : 'Grupo desactivado correctamente.',
      grupo
    })

  } catch (error) {
    return responderError(res, error)
  }
}

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  cambiarEstado
}