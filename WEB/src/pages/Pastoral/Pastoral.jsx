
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

import { obtenerServicios } from '../../api/servicios.api'
import './Pastoral.css'

const iconosServicios = {
  'Catequesis sacramental': BookOpen,
  'Consejería espiritual': HeartHandshake,
  'Formación humana': Users
}

function Pastoral({ onVerCalendario }) {
  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarServicios() {
      try {
        const resultado = await obtenerServicios(controlador.signal)

        if (!controlador.signal.aborted) {
          setServicios(
            resultado.filter(servicio => servicio.area === 'Pastoral')
          )
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error('Error al cargar Pastoral:', err)
          setError('No se pudieron cargar los servicios de Pastoral.')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarServicios()

    return () => controlador.abort()
  }, [])

  return (
    <section className="pastoral-dashboard">

      {/* ENCABEZADO */}

      <header className="pastoral-dashboard-header">
        <div>
          <span className="pastoral-etiqueta">
            LUMEN UNICAH / PASTORAL
          </span>

          <h2>Pastoral Universitaria</h2>

          <p>
            Formación y acompañamiento para tu vida universitaria.
          </p>
        </div>

        <div className="pastoral-header-icono">
          <Church size={28} aria-hidden="true" />
        </div>
      </header>

     
{/* INFORMACIÓN GENERAL */}

<section className="pastoral-informacion">
  <h3>Información general</h3>

  <div className="pastoral-informacion-grid">

    <div className="pastoral-informacion-item">
      <MapPin size={19} aria-hidden="true" />
      <div>
        <span>Ubicación</span>
        <strong>
          Oficina de Bienestar y Pastoral, Edificio B
        </strong>
      </div>
    </div>

    <div className="pastoral-informacion-item">
      <Clock size={19} aria-hidden="true" />
      <div>
        <span>Horario de atención</span>
        <strong>
          Lunes a viernes, 8:00 a. m. – 4:00 p. m.
        </strong>
      </div>
    </div>

    <div className="pastoral-informacion-item">
      <Mail size={19} aria-hidden="true" />
      <div>
        <span>Correo electrónico</span>
        <a href="mailto:pastoralsa@unicah.edu">
          pastoralsa@unicah.edu
        </a>
      </div>
    </div>

    <div className="pastoral-informacion-item">
      <MessageCircle size={19} aria-hidden="true" />
      <div>
        <span>Teléfono / WhatsApp</span>
        <a
          href="https://wa.me/50497000774"
          target="_blank"
          rel="noopener noreferrer"
        >
          +504 9700-0774
        </a>
      </div>
    </div>

  </div>
</section>


      {/* LISTA DE SERVICIOS */}

      <div className="pastoral-seccion-titulo">
        <h3>Servicios de Pastoral</h3>
        <span>Información por confirmar</span>
      </div>

      {cargando && (
        <p className="pastoral-mensaje">Cargando servicios...</p>
      )}

      {error && (
        <p className="pastoral-error" role="alert">
          {error}
        </p>
      )}

      
{!cargando && !error && (
  <div className="pastoral-servicios">
    {servicios.map(servicio => {
      const Icono =
        iconosServicios[servicio.nombre] || Church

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
            </div>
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
)}


     
<section className="pastoral-acciones">
  <h3>¿Necesitas orientación?</h3>

  <p>
    Comunícate con Pastoral Universitaria o consulta
    las próximas actividades del campus.
  </p>

  <div className="pastoral-acciones-botones">
    <a
      href="mailto:pastoralsa@unicah.edu"
      className="pastoral-accion principal"
    >
      <Mail size={18} />
      Enviar correo
    </a>

    <a
      href="https://wa.me/50497000774"
      target="_blank"
      rel="noopener noreferrer"
      className="pastoral-accion secundaria"
    >
      <MessageCircle size={18} />
      WhatsApp
    </a>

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

    </section>
  )
}

export default Pastoral
