const { z } = require('zod')
const servicio = require('../services/bienestar.service')

function campoOpcional(maximo) {

  return z.string()
    .trim()
    .max(maximo)
    .nullable()
    .optional()
    .transform(valor => valor || null)

}

const esquemaCorreo = z.string()
  .trim()
  .max(254)
  .refine(valor =>
    !valor || z.string().email().safeParse(valor).success,
    'Correo electrónico inválido.'
  )
  .nullable()
  .optional()
  .transform(valor => valor || null)

const esquemaContacto = z.object({

  nombre: z.string().trim().min(3).max(250),

  cargo: z.string().trim().min(3).max(250),

  correo: esquemaCorreo,

  telefono: campoOpcional(40),

  horario: z.string().trim().min(1).max(250),

  ubicacion: z.string().trim().min(1).max(250),

  telefonoPublicoAutorizado: z.boolean()

}).refine(
  datos =>
    !datos.telefonoPublicoAutorizado ||
    Boolean(datos.telefono),
  {
    message: 'Debes registrar un teléfono antes de autorizar su publicación.',
    path: ['telefono']
  }
)

const esquemaInformacion = z.object({

  nombre: z.string().trim().min(3).max(250),

  descripcion: z.string().trim().min(3).max(5000),

  contacto: esquemaContacto,

  procedimientoAtencion: z.array(
    z.string().trim().min(1).max(2000)
  ).max(30),

  derivaciones: z.object({

    pastoral: z.string().trim().max(5000),

    academica: z.string().trim().max(5000),

    externa: z.string().trim().max(5000)

  })

})

const esquemaServicio = z.object({

  nombre: z.string().trim().min(3).max(250),

  categoria: z.string().trim().min(1).max(250),

  descripcion: z.string().trim().min(3).max(5000),

  requisitos: campoOpcional(5000),

  importante: campoOpcional(5000)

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

  console.error(
    'Error administrativo de Bienestar:',
    error.message
  )

  return res.status(500).json({
    estado: 'error',
    mensaje: 'No fue posible completar la operación.'
  })
}

function responderValidacion(res, validacion) {

  return res.status(400).json({
    estado: 'error',
    mensaje: 'Revisa los campos del formulario.',
    errores: validacion.error.issues.map(error => ({
      campo: error.path.join('.'),
      mensaje: error.message
    }))
  })
}

// Consultar toda la información administrativa

async function obtener(req, res) {

  try {

    const bienestar =
      await servicio.obtenerBienestarAdmin()

    return res.json({
      estado: 'ok',
      bienestar
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Actualizar información institucional

async function actualizarInformacion(req, res) {

  try {

    const validacion =
      esquemaInformacion.safeParse(req.body)

    if (!validacion.success) {
      return responderValidacion(res, validacion)
    }

    const resultado =
      await servicio.actualizarInformacionBienestar(
        validacion.data
      )

    if (!resultado) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'No existe información de Bienestar.'
      })
    }

    return res.json({
      estado: 'ok',
      mensaje: 'Información de Bienestar actualizada correctamente.'
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Consultar un servicio individual

async function obtenerServicio(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })
    }

    const datos =
      await servicio.obtenerServicioBienestarPorId(id)

    if (!datos) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      servicio: datos
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Crear servicio

async function crearServicio(req, res) {

  try {

    const validacion =
      esquemaServicio.safeParse(req.body)

    if (!validacion.success) {
      return responderValidacion(res, validacion)
    }

    const datos =
      await servicio.crearServicioBienestar(
        validacion.data
      )

    return res.status(201).json({
      estado: 'ok',
      mensaje: 'Servicio registrado correctamente.',
      servicio: datos
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Actualizar servicio

async function actualizarServicio(req, res) {

  try {

    const id = validarId(req.params.id)

    if (!id) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador inválido.'
      })
    }

    const validacion =
      esquemaServicio.safeParse(req.body)

    if (!validacion.success) {
      return responderValidacion(res, validacion)
    }

    const datos =
      await servicio.actualizarServicioBienestar(
        id,
        validacion.data
      )

    if (!datos) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      mensaje: 'Servicio actualizado correctamente.',
      servicio: datos
    })

  } catch (error) {
    return responderError(res, error)
  }
}

// Activar o desactivar servicio

async function cambiarEstado(req, res) {

  try {

    const id = validarId(req.params.id)

    const validacion =
      esquemaEstado.safeParse(req.body)

    if (!id || !validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Identificador o estado inválido.'
      })
    }

    const datos =
      await servicio.cambiarEstadoServicioBienestar(
        id,
        validacion.data.activo
      )

    if (!datos) {
      return res.status(404).json({
        estado: 'error',
        mensaje: 'Servicio no encontrado.'
      })
    }

    return res.json({
      estado: 'ok',
      mensaje: datos.activo
        ? 'Servicio activado correctamente.'
        : 'Servicio desactivado correctamente.',
      servicio: datos
    })

  } catch (error) {
    return responderError(res, error)
  }
}

module.exports = {
  obtener,
  actualizarInformacion,
  obtenerServicio,
  crearServicio,
  actualizarServicio,
  cambiarEstado
}