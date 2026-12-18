
const express = require('express')
const { rateLimit } = require('express-rate-limit')

const { login, actualizarPerfil } = require('../controllers/auth.controller')

const {
  autenticarAdministrador
} = require('../middlewares/auth.middleware')

const router = express.Router()

// Limitar los intentos de inicio de sesión
const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  handler: (req, res) => {
    res.set('Cache-Control', 'no-store')

    return res.status(429).json({
      estado: 'error',
      mensaje: 'Demasiados intentos. Intenta nuevamente en 15 minutos.'
    })
  }
})

// Inicio de sesión
router.post('/login', limitarLogin, login)

// Consultar la sesión del administrador
router.get('/me', autenticarAdministrador, (req, res) => {
  return res.status(200).json({
    estado: 'ok',
    usuario: req.usuario
  })
})


const limitarPerfil = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: req => String(req.usuario.id_usuario),
  handler: (req, res) => res.status(429).json({
    estado: 'error',
    mensaje: 'Demasiados intentos. Intenta en 15 minutos.'
  })
})

router.put(
  '/me',
  autenticarAdministrador,
  limitarPerfil,
  actualizarPerfil
)

module.exports = router

