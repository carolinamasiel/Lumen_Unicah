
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

      <header className="contactos-encabezado">
        <div>
          <span className="contactos-etiqueta">
            LUMEN UNICAH / DIRECTORIO
          </span>
          <h2>Contactos</h2>
          <p>
            Encuentra información de las áreas de
            Bienestar y Pastoral Universitaria.
          </p>
        </div>

        <div className="contactos-icono-principal">
          <ContactRound size={27} aria-hidden="true" />
        </div>
      </header>


      {cargando && (
        <p className="contactos-estado">Cargando contactos...</p>
      )}

      {error && (
        <p className="contactos-error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && (
        <div className="contactos-cuadricula">
          {contactos.map(contacto => (
            <article className="contactos-tarjeta" key={contacto.id}>
              <div className="contactos-tarjeta-superior">
                <div className="contactos-avatar">
                  <ContactRound size={25} aria-hidden="true" />
                </div>

                <span className="contactos-area">
                  {contacto.area}
                </span>
              </div>

              <h3>{contacto.nombre}</h3>
              <p className="contactos-cargo">
                {contacto.cargo || 'Cargo por confirmar'}
              </p>

              <div className="contactos-detalles">
                <div>
                  <MapPin size={16} aria-hidden="true" />
                  <span>
                    {contacto.ubicacion || 'Ubicación por confirmar'}
                  </span>
                </div>

                <div>
                  <Clock size={16} aria-hidden="true" />
                  <span>
                    {contacto.horario || 'Horario por confirmar'}
                  </span>
                </div>

                <div>
  <Phone size={16} aria-hidden="true" />
  <span>
    {contacto.telefono || 'Teléfono por confirmar'}
  </span>
</div>

                <div>
                  <Mail size={16} aria-hidden="true" />
                  <span>
                    {contacto.correo || 'Correo por confirmar'}
                  </span>
                </div>
              </div>

              {contacto.telefono && (
  <a
    href={`https://wa.me/${contacto.telefono.replace(/\D/g, '')}`}
    target="_blank"
    rel="noopener noreferrer"
    className="contactos-whatsapp"
    aria-label={`Escribir por WhatsApp a ${contacto.area}`}
  >
    <MessageCircle size={18} aria-hidden="true" />
    Escribir por WhatsApp
  </a>
)}
            </article>
          ))}

          {contactos.length === 0 && (
            <p>No hay contactos disponibles todavía.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default Contactos
