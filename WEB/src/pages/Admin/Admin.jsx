
import { useState, useEffect } from 'react'

import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft
} from 'lucide-react'

import {
  iniciarSesion,
  obtenerSesion
} from '../../api/auth.api'

import PanelAdmin from './PanelAdmin'

import './Admin.css'

function Admin() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrarClave, setMostrarClave] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [sesion, setSesion] = useState(null)

  // Verificar la vigencia de la sesión
  useEffect(() => {
    if (!sesion) return

    const { token, expiraEn } = sesion

    let vigente = true

    async function verificarSesion() {
      try {
        await obtenerSesion(token)
      } catch {
        if (vigente) {
          setSesion(null)
          setError(
            'Tu sesión terminó. Inicia sesión nuevamente.'
          )
        }
      }
    }

    const intervalo = setInterval(
      verificarSesion,
      60000
    )

    const vencimiento = setTimeout(() => {
      if (vigente) {
        setSesion(null)
        setError('Tu sesión ha expirado.')
      }
    }, Math.max(0, expiraEn - Date.now()))

    return () => {
      vigente = false
      clearInterval(intervalo)
      clearTimeout(vencimiento)
    }
  }, [sesion])

  // Iniciar sesión
  async function manejarLogin(evento) {
    evento.preventDefault()

    if (cargando) return

    setError('')
    setAviso('')
    setCargando(true)

    const inicio = Date.now()

    try {
      const resultado = await iniciarSesion(
        correo.trim(),
        contrasena
      )

      const verificacion = await obtenerSesion(
        resultado.token
      )

      if (
        verificacion.usuario?.rol !== 'administrador'
      ) {
        throw new Error(
          'No tienes permisos administrativos.'
        )
      }

      setSesion({
        token: resultado.token,
        usuario: verificacion.usuario,
        expiraEn: inicio + 30 * 60 * 1000
      })

    } catch (errorLogin) {
      setError(
        errorLogin.message || 'Error al iniciar sesión.'
      )

    } finally {
      setContrasena('')
      setMostrarClave(false)
      setCargando(false)
    }
  }

  // Cerrar sesión
  function cerrarSesion() {
    setSesion(null)
    setCorreo('')
    setContrasena('')
    setMostrarClave(false)
    setError('')
  }

  function alActualizarCuenta(resultado) {
    if (resultado.reiniciarSesion) {
      cerrarSesion()
      setCorreo(resultado.usuario.correo)
      setAviso('Cuenta actualizada. Inicia sesión nuevamente.')
    } else {
      setSesion(anterior => anterior
        ? { ...anterior, usuario: resultado.usuario }
        : anterior
      )
    }
  }

  // Mostrar dashboard si existe una sesión
  if (sesion) {
    return (
      <PanelAdmin
        sesion={sesion}
        cerrarSesion={cerrarSesion}
        alActualizarCuenta={alActualizarCuenta}
      />
    )
  }

  // Mostrar formulario de inicio de sesión
  return (
    <main className="admin-pagina">

      <section className="admin-contenedor">

        <header className="admin-encabezado">
          <img
            src="/logos/unicah.png"
            alt="Universidad Católica de Honduras"
            className="admin-logo"
          />

          <h1>LUMEN UNICAH</h1>

          <p>Bienestar y Pastoral Universitaria</p>

          <span>Campus Santiago Apóstol</span>
        </header>

        <div className="admin-contenido">

          <div className="admin-icono">
            <ShieldCheck size={30} />
          </div>

          <h2>Acceso administrativo</h2>

          <p className="admin-descripcion">
            Ingresa tus credenciales para continuar.
          </p>

          <form
            className="admin-formulario"
            onSubmit={manejarLogin}
          >

            <label htmlFor="admin-correo">
              Correo electrónico
            </label>

            <div className="admin-campo">
              <Mail size={19} />

              <input
                id="admin-correo"
                type="email"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                placeholder="Correo electrónico"
                autoComplete="username"
                maxLength={150}
                disabled={cargando}
                required
              />
            </div>

            <label htmlFor="admin-contrasena">
              Contraseña
            </label>

            <div className="admin-campo">

              <LockKeyhole size={19} />

              <input
                id="admin-contrasena"
                type={mostrarClave ? 'text' : 'password'}
                value={contrasena}
                onChange={e => setContrasena(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                minLength={12}
                maxLength={72}
                disabled={cargando}
                required
              />

              <button
                type="button"
                className="admin-ver-clave"
                aria-label={
                  mostrarClave
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
                onClick={() => setMostrarClave(!mostrarClave)}
              >
                {mostrarClave
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>

            </div>

            {aviso && (
              <div className="cuenta-exito" role="status">
                {aviso}
              </div>
            )}

            {error && (
              <div className="admin-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-boton"
              disabled={cargando}
            >
              {cargando
                ? 'Verificando credenciales...'
                : 'Iniciar sesión'
              }
            </button>

          </form>

          <a href="/" className="admin-regresar">
            <ArrowLeft size={16} />
            Volver a LUMEN
          </a>

        </div>

      </section>

      <footer className="admin-pie">
        LUMEN UNICAH · Acceso exclusivo para personal autorizado
      </footer>

    </main>
  )
}

export default Admin
