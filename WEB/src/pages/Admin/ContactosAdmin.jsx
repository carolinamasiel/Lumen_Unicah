import { useEffect, useState } from 'react'
import {
  Users,
  Pencil,
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Save
} from 'lucide-react'

import {
  obtenerBienestarAdmin,
  actualizarInformacionBienestar
} from '../../api/bienestarAdmin.api'

import {
  obtenerPastoralAdmin,
  actualizarInformacionPastoral
} from '../../api/pastoralAdmin.api'

import './ActividadesAdmin.css'

const areas = [
  {
    clave: 'bienestar',
    nombre: 'Bienestar Universitario',
    obtener: obtenerBienestarAdmin,
    guardar: actualizarInformacionBienestar
  },
  {
    clave: 'pastoral',
    nombre: 'Pastoral Universitaria',
    obtener: obtenerPastoralAdmin,
    guardar: actualizarInformacionPastoral
  }
]

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre del responsable' },
  { nombre: 'cargo', etiqueta: 'Cargo' },
  { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'ubicacion', etiqueta: 'Ubicación' },
  { nombre: 'horario', etiqueta: 'Horario de atención' }
]

function ContactosAdmin({ token }) {
  const [contactos, setContactos] = useState([])
  const [formulario, setFormulario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)
      setError('')

      try {
        const resultado = await Promise.all(
          areas.map(async area => {
            const datos = await area.obtener(token)

            return {
              ...area,
              contacto: datos.contacto
            }
          })
        )

        if (vigente) setContactos(resultado)
      } catch (e) {
        if (vigente) setError(e.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()

    return () => {
      vigente = false
    }
  }, [token, recarga])

  function editar(item) {
    setError('')
    setMensaje('')

    setFormulario({
      area: item.clave,
      contacto: {
        nombre: item.contacto.nombre || '',
        cargo: item.contacto.cargo || '',
        correo: item.contacto.correo || '',
        telefono: item.contacto.telefono || '',
        ubicacion: item.contacto.ubicacion || '',
        horario: item.contacto.horario || '',
        telefonoPublicoAutorizado:
          item.contacto.telefonoPublicoAutorizado === true
      }
    })
  }

  function cambiarCampo(nombre, valor) {
    setFormulario(anterior => ({
      ...anterior,
      contacto: {
        ...anterior.contacto,
        [nombre]: valor
      }
    }))
  }

  async function guardar(e) {
    e.preventDefault()

    if (!formulario || guardando) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      const area = areas.find(
        item => item.clave === formulario.area
      )

      const datos = await area.obtener(token)

      const informacion = {
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        contacto: {
          ...datos.contacto,
          ...formulario.contacto
        }
      }

      if (area.clave === 'bienestar') {
        informacion.procedimientoAtencion =
          datos.procedimientoAtencion

        informacion.derivaciones =
          datos.derivaciones
      }

      await area.guardar(token, informacion)

      setFormulario(null)
      setMensaje('Contacto actualizado correctamente.')
      setRecarga(valor => valor + 1)

    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="lumen-actividades">

      <header className="la-encabezado">
        <div>
          <h2>Directorio institucional</h2>
          <p>Administra los contactos oficiales de LUMEN.</p>
        </div>
      </header>

      <div className="la-resumen">
        <div className="la-metrica">
          <Users size={24} />
          <span>Contactos registrados</span>
          <strong>{contactos.length}</strong>
        </div>

        <div className="la-metrica">
          <ShieldCheck size={24} />
          <span>Teléfonos autorizados</span>
          <strong>
            {contactos.filter(
              item =>
                item.contacto.telefonoPublicoAutorizado &&
                item.contacto.telefono
            ).length}
          </strong>
        </div>
      </div>

      {error && (
        <div className="la-mensaje la-error" role="alert">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="la-mensaje la-exito" role="status">
          {mensaje}
        </div>
      )}

      {formulario && (
        <div className="la-panel">

          <h3>
            Editar contacto de {formulario.area}
          </h3>

          <form
            className="la-formulario"
            onSubmit={guardar}
          >

            <div className="la-campos">
              {campos.map(campo => (
                <label key={campo.nombre}>
                  {campo.etiqueta}

                  <input
                    type={campo.tipo || 'text'}
                    value={formulario.contacto[campo.nombre]}
                    required={campo.nombre !== 'telefono'}
                    disabled={guardando}
                    onChange={e =>
                      cambiarCampo(
                        campo.nombre,
                        e.target.value
                      )
                    }
                  />
                </label>
              ))}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <input
                type="checkbox"
                style={{ width: '20px', height: '20px' }}
                checked={
                  formulario.contacto.telefonoPublicoAutorizado
                }
                disabled={guardando}
                onChange={e =>
                  cambiarCampo(
                    'telefonoPublicoAutorizado',
                    e.target.checked
                  )
                }
              />

              Autorizar la publicación del teléfono
            </label>

            <p>
              Si desactivas esta opción, el teléfono no
              deberá mostrarse en el directorio público
              ni en las respuestas de LUMEN.
            </p>

            <div className="la-acciones">

              <button
                type="button"
                className="la-secundario"
                disabled={guardando}
                onClick={() => setFormulario(null)}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="la-primario"
                disabled={guardando}
              >
                <Save size={18} />
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>

            </div>
          </form>
        </div>
      )}

      {cargando && (
        <p className="la-vacio">
          Cargando contactos...
        </p>
      )}

      {!cargando && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: '18px'
          }}
        >
          {contactos.map(item => {
            const contacto = item.contacto

            return (
              <article
                key={item.clave}
                className="la-panel"
                style={{ minWidth: 0, overflowWrap: 'anywhere' }}
              >

                <span className="la-categoria">
                  {item.nombre}
                </span>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    margin: '20px 0'
                  }}
                >

                  <div
                    style={{
                      background: '#EDF2FF',
                      color: '#092A80',
                      padding: '14px',
                      borderRadius: '14px',
                      flexShrink: 0
                    }}
                  >
                    <Users size={28} />
                  </div>

                  <div>
                    <h3>{contacto.nombre}</h3>
                    <p>{contacto.cargo}</p>
                  </div>

                </div>

                <div style={{
                  display: 'grid',
                  gap: '16px',
                  marginBottom: '20px'
                }}>

                  {[
                    [Mail, 'Correo', contacto.correo],
                    [Phone, 'Teléfono', contacto.telefono],
                    [MapPin, 'Ubicación', contacto.ubicacion],
                    [Clock, 'Horario', contacto.horario]
                  ].map(([Icono, etiqueta, valor]) => (
                    <div
                      key={etiqueta}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px'
                      }}
                    >
                      <Icono
                        size={19}
                        color="#174BA0"
                        style={{ flexShrink: 0 }}
                      />

                      <div>
                        <small>{etiqueta}</small>
                        <p>{valor || 'No registrado'}</p>
                      </div>
                    </div>
                  ))}

                </div>

                <span className={
                  'la-estado ' +
                  (contacto.telefonoPublicoAutorizado && contacto.telefono
                    ? 'confirmada'
                    : 'cancelada')
                }>
                  {contacto.telefonoPublicoAutorizado && contacto.telefono
                    ? 'Teléfono autorizado'
                    : 'Teléfono no publicado'}
                </span>

                <div style={{ marginTop: '20px' }}>
                  <button
                    type="button"
                    className="la-primario"
                    disabled={guardando}
                    onClick={() => editar(item)}
                  >
                    <Pencil size={17} />
                    Editar contacto
                  </button>
                </div>

              </article>
            )
          })}
        </div>
      )}

    </section>
  )
}

export default ContactosAdmin
