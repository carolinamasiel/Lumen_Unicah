import { useEffect, useState } from 'react'

import {
  Church,
  MapPin,
  Clock,
  BookOpen,
  HeartHandshake,
  Users,
  Info,
  Mail,
  MessageCircle,
  CalendarDays,
  ChevronDown
} from 'lucide-react'

import { obtenerPastoral } from '../../api/pastoral.api'
import './Pastoral.css'

const iconosServicios = {
  'Catequesis sacramental': BookOpen,
  'Consejería espiritual': HeartHandshake,
  'Formación humana': Users
}

function obtenerEnlaceWhatsApp(telefono) {

  if (!telefono) return null

  const numero = telefono.replace(/\D/g, '')

  if (numero.length === 8) {
    return `https://wa.me/504${numero}`
  }

  if (numero.length >= 10 && numero.length <= 15) {
    return `https://wa.me/${numero}`
  }

  return null
}

function enlaceSeguro(enlace) {

  try {

    const url = new URL(enlace)

    return url.protocol === 'https:'
      ? url.href
      : null

  } catch {
    return null
  }
}

function Pastoral({ onVerCalendario }) {

  const [pastoral, setPastoral] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const controlador = new AbortController()

    async function cargarPastoral() {

      try {

        const resultado = await obtenerPastoral(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setPastoral(resultado)
        }

      } catch (err) {

        if (!controlador.signal.aborted) {

          console.error('Error al cargar Pastoral:', err)

          setError(
            'No se pudo cargar la información de Pastoral.'
          )

        }

      } finally {

        if (!controlador.signal.aborted) {
          setCargando(false)
        }

      }

    }

    cargarPastoral()

    return () => controlador.abort()

  }, [])

  const servicios = pastoral?.servicios || []

  const contacto = pastoral?.contacto || {}

  const telefono = contacto.telefonoPublicoAutorizado
    ? contacto.telefono
    : null

  const enlaceWhatsApp = obtenerEnlaceWhatsApp(telefono)

  return (

    <section className="pastoral-dashboard">

      {/* ENCABEZADO */}

      <header className="pastoral-dashboard-header">

        <div>

          <span className="pastoral-etiqueta">
            LUMEN UNICAH / PASTORAL
          </span>

          <h2>
            {pastoral?.nombre || 'Pastoral Universitaria'}
          </h2>

          {pastoral?.descripcion && (
            <p>{pastoral.descripcion}</p>
          )}

        </div>

        <div className="pastoral-header-icono">

          <Church size={28} aria-hidden="true" />

        </div>

      </header>

      {/* MENSAJES DE CARGA */}

      {cargando && (

        <p className="pastoral-mensaje">
          Cargando información de Pastoral...
        </p>

      )}

      {error && (

        <p className="pastoral-error" role="alert">
          {error}
        </p>

      )}

      {!cargando && !error && pastoral && (

        <>

          {/* INFORMACIÓN GENERAL */}

          <section className="pastoral-informacion">

            <h3>Información general</h3>

            <div className="pastoral-informacion-grid">

              <div className="pastoral-informacion-item">

                <MapPin size={19} aria-hidden="true" />

                <div>

                  <span>Ubicación</span>

                  <strong>

                    {contacto.ubicacion || 'Por confirmar'}

                  </strong>

                </div>

              </div>

              <div className="pastoral-informacion-item">

                <Clock size={19} aria-hidden="true" />

                <div>

                  <span>Horario de atención</span>

                  <strong>

                    {contacto.horario || 'Por confirmar'}

                  </strong>

                </div>

              </div>

              {contacto.correo && (

                <div className="pastoral-informacion-item">

                  <Mail size={19} aria-hidden="true" />

                  <div>

                    <span>Correo electrónico</span>

                    <a href={`mailto:${contacto.correo}`}>

                      {contacto.correo}

                    </a>

                  </div>

                </div>

              )}

              {telefono && (

                <div className="pastoral-informacion-item">

                  <MessageCircle size={19} aria-hidden="true" />

                  <div>

                    <span>Teléfono / WhatsApp</span>

                    {enlaceWhatsApp ? (

                      <a
                        href={enlaceWhatsApp}
                        target="_blank"
                        rel="noopener noreferrer"
                      >

                        {telefono}

                      </a>

                    ) : (

                      <strong>{telefono}</strong>

                    )}

                  </div>

                </div>

              )}

              {contacto.nombre && (

                <div className="pastoral-informacion-item">

                  <Users size={19} aria-hidden="true" />

                  <div>

                    <span>Contacto institucional</span>

                    <strong>{contacto.nombre}</strong>

                  </div>

                </div>

              )}

            </div>

          </section>

          {/* LISTA DE SERVICIOS */}

          <div className="pastoral-servicios">

            {servicios.map(servicio => {

              const Icono =
                iconosServicios[servicio.nombre] || Church

              const inscripcion =
                enlaceSeguro(servicio.inscripcion)

              return (

                <details
                  className="pastoral-servicio"
                  key={servicio.id}
                >

                  <summary className="pastoral-servicio-resumen">

                    <span className="pastoral-servicio-nombre">

                      <Icono size={21} aria-hidden="true" />

                      {servicio.nombre}

                    </span>

                    <ChevronDown
                      size={19}
                      className="pastoral-servicio-flecha"
                      aria-hidden="true"
                    />

                  </summary>

                  <div className="pastoral-servicio-contenido">

                    <p>{servicio.descripcion}</p>

                    <div className="pastoral-servicio-detalles">

                      <div>

                        <Clock size={16} aria-hidden="true" />

                        <span>

                          {servicio.horario ||
                            'Horario por confirmar'}

                        </span>

                      </div>

                      <div>

                        <MapPin size={16} aria-hidden="true" />

                        <span>

                          {servicio.ubicacion ||
                            'Ubicación por confirmar'}

                        </span>

                      </div>

                      {servicio.requisitos && (

                        <div>

                          <Info size={16} aria-hidden="true" />

                          <span>

                            Requisitos: {servicio.requisitos}

                          </span>

                        </div>

                      )}

                    </div>

                    {inscripcion && (

                      <a
                        href={inscripcion}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pastoral-accion secundaria"
                      >

                        Inscribirme

                      </a>

                    )}

                  </div>

                </details>

              )

            })}

            {servicios.length === 0 && (

              <p className="pastoral-mensaje">
                Aún no hay servicios publicados.
              </p>

            )}

          </div>

          {/* ACCIONES */}

          <section className="pastoral-acciones">

            <h3>¿Necesitas orientación?</h3>

            <p>

              Comunícate con Pastoral Universitaria o consulta
              las próximas actividades del campus.

            </p>

            <div className="pastoral-acciones-botones">

              {enlaceWhatsApp && (

                <a
                  href={enlaceWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pastoral-accion secundaria"
                >

                  <MessageCircle size={18} />

                  WhatsApp

                </a>

              )}

              <button
                type="button"
                className="pastoral-accion secundaria"
                onClick={onVerCalendario}
                disabled={!onVerCalendario}
              >

                <CalendarDays size={18} />

                Ver calendario

              </button>

            </div>

          </section>

          <p className="pastoral-nota">

            <Info size={16} aria-hidden="true" />

            Los horarios y requisitos deben confirmarse con Pastoral.

          </p>

        </>

      )}

    </section>

  )

}

export default Pastoral