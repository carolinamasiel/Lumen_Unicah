
import { useEffect, useState } from 'react'
import {
  Church,
  MapPin,
  Clock,
  BookOpen,
  HeartHandshake,
  Users,
  Info
} from 'lucide-react'

import { obtenerServicios } from '../../api/servicios.api'
import './Pastoral.css'

const iconosServicios = {
  'Catequesis sacramental': BookOpen,
  'Consejería espiritual': HeartHandshake,
  'Formación humana': Users
}

function Pastoral() {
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

      {/* RESUMEN */}

      <div className="pastoral-resumen">
        <article className="pastoral-resumen-card">
          <div className="pastoral-resumen-titulo">
            <BookOpen size={18} aria-hidden="true" />
            <span>Servicios identificados</span>
          </div>

          <strong>
            {cargando ? '...' : error ? '—' : servicios.length}
          </strong>

          <small>Información preliminar de Pastoral</small>
        </article>

        <article className="pastoral-resumen-card">
          <div className="pastoral-resumen-titulo">
            <MapPin size={18} aria-hidden="true" />
            <span>Ubicación de atención</span>
          </div>

          <strong className="pastoral-ubicacion">Edificio B</strong>

          <small>Oficina de Bienestar y Pastoral</small>
        </article>
      </div>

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
            const Icono = iconosServicios[servicio.nombre] || Church

            return (
              <article className="pastoral-servicio" key={servicio.id}>
                <div className="pastoral-servicio-icono">
                  <Icono size={23} aria-hidden="true" />
                </div>

                <h4>{servicio.nombre}</h4>
                <p>{servicio.descripcion}</p>

                <div className="pastoral-servicio-detalles">
                  <div>
                    <Clock size={15} aria-hidden="true" />
                    <span>{servicio.horario || 'Horario por confirmar'}</span>
                  </div>

                  <div>
                    <MapPin size={15} aria-hidden="true" />
                    <span>
                      {servicio.ubicacion || 'Ubicación por confirmar'}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}

          {servicios.length === 0 && (
            <p className="pastoral-mensaje">
              Aún no hay servicios publicados.
            </p>
          )}
        </div>
      )}

      <p className="pastoral-nota">
        <Info size={16} aria-hidden="true" />
        Los horarios y requisitos deben confirmarse con Pastoral.
      </p>

    </section>
  )
}

export default Pastoral
