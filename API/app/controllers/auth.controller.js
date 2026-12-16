
const { z } = require('zod')
const { iniciarSesion } = require('../services/auth.service')

// Validar las credenciales recibidas
const loginSchema = z.object({
  correo: z.string()
    .trim()
    .email()
    .max(150),

  contrasena: z.string()
    .min(12)
    .refine(
      valor => Buffer.byteLength(valor, 'utf8') <= 72,
      { message: 'Contraseña demasiado larga' }
    )
})

async function login(req, res) {
  res.set('Cache-Control', 'no-store')

  try {
    const validacion = loginSchema.safeParse(req.body)

    if (!validacion.success) {
      return res.status(400).json({
        estado: 'error',
        mensaje: 'Los datos ingresados no son válidos.'
      })
    }

    const { correo, contrasena } = validacion.data

    const resultado = await iniciarSesion(
      correo,
      contrasena
    )

    if (!resultado) {
      return res.status(401).json({
        estado: 'error',
        mensaje: 'Correo o contraseña incorrectos.'
      })
    }

    return res.status(200).json({
      estado: 'ok',
      mensaje: 'Inicio de sesión exitoso.',
      token: resultado.token,
      usuario: resultado.usuario
    })

  } catch (error) {
    console.error(
      'Error interno en la autenticación:',
      error.name
    )

    return res.status(500).json({
      estado: 'error',
      mensaje: 'No fue posible iniciar sesión.'
    })
  }
}

module.exports = { login }
