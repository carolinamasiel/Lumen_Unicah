
import { useEffect, useState } from 'react'
import {
  HeartHandshake,
  GraduationCap,
  BookOpen,
  MapPin,
  Clock,
  Mail,
  ArrowRight
} from 'lucide-react'

import {
  obtenerBienestar,
  obtenerBecas
} from '../../api/bienestar.api'
import SolicitudBeca from './SolicitudBeca'
import './Bienestar.css'

function Bienestar() {
  const [bienestar, setBienestar] = useState(null)
  const [becas, setBecas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mostrarBecas, setMostrarBecas] = useState(false)
  const [mostrarSolicitud, setMostrarSolicitud] = useState(false)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarInformacion() {
      try {
        const [datosBienestar, datosBecas] = await Promise.all([
          obtenerBienestar(controlador.signal),
          obtenerBecas(controlador.signal)
        ])

        if (!controlador.signal.aborted) {
          setBienestar(datosBienestar)
          setBecas(datosBecas)
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error('Error al cargar Bienestar:', err)
          setError('No se pudo cargar la información.')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarInformacion()

    return () => controlador.abort()
  }, [])

  return (
    <section className="bienestar-pagina">

      <header className="bienestar-encabezado">
        <div>
          <span className="bienestar-etiqueta">
            LUMEN UNICAH / BIENESTAR
          </span>

          <h2>Bienestar Universitario</h2>

          <p>
            Orientación, apoyo y acompañamiento
            durante tu vida universitaria.
          </p>
        </div>

        <div className="bienestar-icono-principal">
          <HeartHandshake size={28} />
        </div>
      </header>

      {cargando && <p>Cargando información...</p>}

      {error && <p role="alert">{error}</p>}

      {!cargando && !error && bienestar && (
        <>
          <div className="bienestar-resumen">
            <article className="bienestar-resumen-card">
              <BookOpen size={20} />
              <span>Servicios identificados</span>
              <strong>{bienestar.servicios.length}</strong>
            </article>

            <article className="bienestar-resumen-card">
              <GraduationCap size={20} />
              <span>Programas de becas</span>
              <strong>{becas.length}</strong>
            </article>

            <article className="bienestar-resumen-card">
              <Clock size={20} />
              <span>Horario de atención</span>
              <strong className="bienestar-horario">
                Lunes a viernes
              </strong>
              <small>8:00 a. m. – 5:00 p. m.</small>
            </article>
          </div>

          <div className="bienestar-titulo-seccion">
            <h3>Servicios de Bienestar</h3>
            <span>Orientación estudiantil</span>
          </div>

          <div className="bienestar-servicios">
            {bienestar.servicios.map(servicio => (
              <article
                className="bienestar-servicio"
                key={servicio.id}
              >
                <span className="bienestar-categoria">
                  {servicio.categoria}
                </span>

                <h4>{servicio.nombre}</h4>
                <p>{servicio.descripcion}</p>
              </article>
            ))}
          </div>

          <div className="bienestar-titulo-seccion bienestar-separacion">
            <h3>Programas de becas</h3>

            <button
              type="button"
              className="bienestar-boton-becas"
              onClick={() => setMostrarBecas(!mostrarBecas)}
              aria-expanded={mostrarBecas}
            >
              {mostrarBecas ? 'Ocultar becas' : 'Ver becas'}
              <ArrowRight size={16} />
            </button>
          </div>

          {mostrarBecas && (
            <div className="bienestar-becas">
              {becas.map(beca => (
                <article
                  className="bienestar-beca"
                  key={beca.id}
                >
                  <GraduationCap size={22} />

                  <h4>{beca.nombre}</h4>
                  <p>{beca.descripcion}</p>

                  <details>
                    <summary>Beneficios y requisitos</summary>

                    <strong>Beneficios</strong>
                    <ul>
                      {beca.beneficios.map((beneficio, i) => (
                        <li key={i}>{beneficio}</li>
                      ))}
                    </ul>

                    <strong>Requisitos</strong>
                    <ul>
                      {beca.requisitos.map((requisito, i) => (
                        <li key={i}>{requisito}</li>
                      ))}
                    </ul>
                  </details>
                </article>
              ))}
            </div>
          )}

          <p className="bienestar-nota-becas">
            Los beneficios y requisitos de becas deben
            confirmarse con Bienestar Universitario.
          </p>
          <div className="bienestar-descarga">
  <h3>¿Quieres solicitar una beca?</h3>

  <p>
    Elige cómo deseas completar el formulario oficial
    REG-PS.206 de la Universidad Católica de Honduras.
  </p>

  <div className="bienestar-opciones-solicitud">

    <a
      href="/formularios/solicitud-beca-unicah.docx"
      download="solicitud-beca-unicah.docx"
      className="bienestar-boton-becas"
    >
      Descargar formulario vacío
      <ArrowRight size={16} />
    </a>

    <button
      type="button"
      className="bienestar-boton-becas"
      onClick={() => setMostrarSolicitud(!mostrarSolicitud)}
      aria-expanded={mostrarSolicitud}
    >
      {mostrarSolicitud
        ? 'Cerrar formulario'
        : 'Llenar con LUMEN'}
    </button>

  </div>

  {mostrarSolicitud && (
    <div className="bienestar-formulario-solicitud">
      <SolicitudBeca />
    </div>
  )}
</div>
          <div className="bienestar-contacto">
            <h3>¿Necesitas orientación?</h3>

            <p>
             Lic. {bienestar.contacto.nombre}
{' · '}
{bienestar.contacto.cargo}
            </p>

            <div>
              <MapPin size={16} />
              <span>{bienestar.contacto.ubicacion}</span>
            </div>

            <div>
              <Mail size={16} />
              <a href={`mailto:${bienestar.contacto.correo}`}>
                {bienestar.contacto.correo}
              </a>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Bienestar
