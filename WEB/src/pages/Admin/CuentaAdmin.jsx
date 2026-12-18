
import { useState } from 'react'
import { actualizarPerfil } from '../../api/auth.api'

export default function CuentaAdmin({ sesion, alActualizarCuenta }) {
  const [nombre, setNombre] = useState(sesion.usuario.nombre)
  const [correo, setCorreo] = useState(sesion.usuario.correo)
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cambioCorreo =
    correo.trim().toLowerCase() !== sesion.usuario.correo.toLowerCase()

  const cambios =
    nombre.trim() !== sesion.usuario.nombre ||
    cambioCorreo || Boolean(nueva)

  function restablecer() {
    setNombre(sesion.usuario.nombre)
    setCorreo(sesion.usuario.correo)
    setActual('')
    setNueva('')
    setConfirmar('')
    setError('')
    setMensaje('')
  }

  async function guardar(evento) {
    evento.preventDefault()

    if (guardando || !cambios) return

    setError('')
    setMensaje('')

    if (nueva !== confirmar) {
      setError('Las contraseñas nuevas no coinciden.')
      return
    }

    if (nueva && (
      nueva.length < 12 ||
      new TextEncoder().encode(nueva).length > 72
    )) {
      setError('La contraseña debe tener al menos 12 caracteres y máximo 72 bytes.')
      return
    }

    if (cambioCorreo || nueva) {
      if (!window.confirm(
        'Se cerrará la sesión y deberás ingresar con tus datos actualizados. ¿Continuar?'
      )) return
    }

    setGuardando(true)

    try {
      const datos = {
        nombre: nombre.trim(),
        correo: correo.trim(),
        contrasena_actual: actual
      }

      if (nueva) datos.nueva_contrasena = nueva

      const respuesta = await actualizarPerfil(
        sesion.token,
        datos
      )

      setNombre(respuesta.usuario.nombre)
      setCorreo(respuesta.usuario.correo)
      setMensaje('Cuenta actualizada correctamente.')
      alActualizarCuenta(respuesta)

    } catch (error) {
      setError(error.message)
    } finally {
      setActual('')
      setNueva('')
      setConfirmar('')
      setGuardando(false)
    }
  }

  return (
    <section className="panel cuenta-admin">
      <h2>Cuenta administrativa</h2>

      <p>Actualiza tus datos personales y credenciales de acceso.</p>

      <form className="cuenta-formulario" onSubmit={guardar}>
        <fieldset disabled={guardando}>
          <div className="cuenta-campos">

            <label>
              Nombre completo
              <input
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                minLength={2}
                maxLength={100}
                autoComplete="name"
                required
              />
            </label>

            <label>
              Correo electrónico
              <input
                type="email"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                maxLength={150}
                autoComplete="username"
                required
              />
            </label>

            <label>
              Rol
              <input value={sesion.usuario.rol} readOnly />
            </label>
          </div>

          <h3>Seguridad de la cuenta</h3>

          <label>
            Contraseña actual *
            <input
              type="password"
              value={actual}
              onChange={e => setActual(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <div className="cuenta-campos">
            <label>
              Nueva contraseña (opcional)
              <input
                type="password"
                value={nueva}
                onChange={e => setNueva(e.target.value)}
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
              />
            </label>

            <label>
              Confirmar nueva contraseña
              <input
                type="password"
                value={confirmar}
                onChange={e => setConfirmar(e.target.value)}
                autoComplete="new-password"
              />
            </label>
          </div>

          <p>Deja la nueva contraseña vacía si deseas conservar la actual.</p>

          {error && (
            <div className="cuenta-error" role="alert">{error}</div>
          )}

          {mensaje && (
            <div className="cuenta-exito" role="status">{mensaje}</div>
          )}

          <div className="cuenta-acciones">
            <button type="button" onClick={restablecer}>
              Cancelar
            </button>

            <button
              type="submit"
              className="cuenta-guardar"
              disabled={!cambios || !actual || guardando}
            >
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  )
}
