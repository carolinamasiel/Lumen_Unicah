
import { useEffect, useState } from 'react'
import {
  ContactRound,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle
} from 'lucide-react'

import { obtenerContactos } from '../../api/contactos.api'
import './Contactos.css'

function Contactos() {
  const [contactos, setContactos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarContactos() {
      try {
        const resultado = await obtenerContactos(controlador.signal)

        if (!controlador.signal.aborted) {
          setContactos(resultado)
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error('Error al cargar contactos:', err)
          setError('No se pudieron cargar los contactos.')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarContactos()

    return () => controlador.abort()
  }, [])

  return (
    <section className="contactos-pagina">

      {/* ENCABEZADO */}

      <header className="contactos-encabezado">
        <div>
          <span className="contactos-etiqueta">
            LUMEN UNICAH / DIRECTORIO
          </span>

          <h2>Contactos</h2>

          <p>
            Comunícate con Bienestar y Pastoral Universitaria.
          </p>
        </div>

        <div className="contactos-icono-principal">
          <ContactRound size={27} aria-hidden="true" />
        </div>
      </header>

      {/* ESTADOS */}

      {cargando && (
        <p className="contactos-estado">
          Cargando contactos...
        </p>
      )}

      {error && (
        <p className="contactos-error" role="alert">
          {error}
        </p>
      )}

      {/* DIRECTORIO */}

      {!cargando && !error && (
        <>
          <div className="contactos-cuadricula">

            {contactos.map(contacto => {
              const telefono = contacto.telefono || ''
              const numeroLimpio = telefono.replace(/\D/g, '')

              const correo = contacto.correo || ''

              return (
                <article
                  className="contactos-tarjeta"
                  key={contacto.id}
                >

                  <div className="contactos-tarjeta-superior">
                    <span className="contactos-area">
                      {contacto.area}
                    </span>
                  </div>

                  <h3>{contacto.nombre}</h3>

                  <p className="contactos-cargo">
                    {contacto.cargo || 'Cargo por confirmar'}
                  </p>

                  {/* DATOS */}

                  <div className="contactos-detalles">

                    <div>
                      <MapPin size={17} aria-hidden="true" />
                      <span>
                        {contacto.ubicacion ||
                          'Ubicación por confirmar'}
                      </span>
                    </div>

                    <div>
                      <Clock size={17} aria-hidden="true" />
                      <span>
                        {contacto.horario ||
                          'Horario por confirmar'}
                      </span>
                    </div>

                    <div>
                      <Phone size={17} aria-hidden="true" />

                      {telefono ? (
                        <a href={`tel:+${numeroLimpio}`}>
                          {telefono}
                        </a>
                      ) : (
                        <span>Teléfono por confirmar</span>
                      )}
                    </div>

                    <div>
                      <Mail size={17} aria-hidden="true" />

                      {correo ? (
                        <a href={`mailto:${correo}`}>
                          {correo}
                        </a>
                      ) : (
                        <span>Correo por confirmar</span>
                      )}
                    </div>

                  </div>

                  {/* ACCIONES */}

{/* ACCIONES: SOLO WHATSAPP */}

{numeroLimpio && (
  <div className="contactos-acciones">
    <a
      href={`https://wa.me/${numeroLimpio}`}
      target="_blank"
      rel="noopener noreferrer"
      className="contactos-whatsapp"
      aria-label={`Escribir por WhatsApp a ${contacto.nombre}`}
    >
      <MessageCircle size={18} aria-hidden="true" />
      Escribir por WhatsApp
    </a>
  </div>
)}


                </article>
              )
            })}

            {contactos.length === 0 && (
              <p className="contactos-estado">
                No hay contactos disponibles todavía.
              </p>
            )}

          </div>

          {/* INFORMACIÓN DE UBICACIÓN */}

          {contactos.length > 0 && (
            <div className="contactos-ubicacion-general">
              <MapPin size={18} aria-hidden="true" />
              <span>
                Para atención presencial, consulta la ubicación
                indicada en cada contacto.
              </span>
            </div>
          )}
        </>
      )}

    </section>
  )
}

export default Contactos
