
import { useEffect, useState } from 'react'
import {
  HeartHandshake,
  GraduationCap,
  BookOpen,
  MapPin,
  Clock,
  Mail,
  ArrowRight,
  ChevronDown,
  Download,
  FilePenLine,
  Info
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

  // Pestañas: servicios, becas o solicitud
  const [pestanaActiva, setPestanaActiva] = useState('servicios')

  // Formulario para completar la solicitud con LUMEN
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
          setError('')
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

  // Agrupar servicios usando las categorías reales de la API
  const servicios = Array.isArray(bienestar?.servicios)
    ? bienestar.servicios
    : []

  const programasBecas = Array.isArray(becas)
    ? becas
    : []

  const serviciosPorCategoria = servicios.reduce(
    (grupos, servicio) => {
      const categoria =
        servicio.categoria?.trim() || 'Otros servicios'

      if (!grupos[categoria]) {
        grupos[categoria] = []
      }

      grupos[categoria].push(servicio)

      return grupos
    },
    {}
  )

  const categorias = Object.entries(serviciosPorCategoria)

  return (
    <section className="bienestar-pagina">

      {/* ======================================
          ENCABEZADO
          ====================================== */}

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
          <HeartHandshake
            size={28}
            aria-hidden="true"
          />
        </div>
      </header>

      {/* ======================================
          ESTADOS DE CARGA Y ERROR
          ====================================== */}

      {cargando && (
        <p role="status">
          Cargando información de Bienestar...
        </p>
      )}

      {error && (
        <p role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && bienestar && (
        <>

          {/* ======================================
              RESUMEN COMPACTO
              ====================================== */}

          <div className="bienestar-resumen">

            <div className="bienestar-resumen-card">
              <BookOpen
                size={19}
                aria-hidden="true"
              />

              <strong>{servicios.length}</strong>
              <span>servicios</span>
            </div>

            <div className="bienestar-resumen-card">
              <GraduationCap
                size={20}
                aria-hidden="true"
              />

              <strong>{programasBecas.length}</strong>
              <span>programas de becas</span>
            </div>

            <div className="bienestar-resumen-card">
              <Clock
                size={19}
                aria-hidden="true"
              />

              <span>
                Lunes a viernes
              </span>

              <strong className="bienestar-horario">
                8:00 a. m. – 5:00 p. m.
              </strong>
            </div>

          </div>

          {/* ======================================
              PESTAÑAS
              ====================================== */}

          <div
            className="bienestar-pestanas"
            aria-label="Secciones de Bienestar"
          >

            <button
              type="button"
              className={`bienestar-pestana ${
                pestanaActiva === 'servicios' ? 'activa' : ''
              }`}
              onClick={() => setPestanaActiva('servicios')}
              aria-pressed={pestanaActiva === 'servicios'}
            >
              <BookOpen size={18} aria-hidden="true" />
              Servicios
            </button>

            <button
              type="button"
              className={`bienestar-pestana ${
                pestanaActiva === 'becas' ? 'activa' : ''
              }`}
              onClick={() => setPestanaActiva('becas')}
              aria-pressed={pestanaActiva === 'becas'}
            >
              <GraduationCap size={18} aria-hidden="true" />
              Becas
            </button>

            <button
              type="button"
              className={`bienestar-pestana ${
                pestanaActiva === 'solicitud' ? 'activa' : ''
              }`}
              onClick={() => setPestanaActiva('solicitud')}
              aria-pressed={pestanaActiva === 'solicitud'}
            >
              <FilePenLine size={18} aria-hidden="true" />
              Solicitud de beca
            </button>

          </div>

          {/* ======================================
              PESTAÑA 1: SERVICIOS
              ====================================== */}

          {pestanaActiva === 'servicios' && (
            <section
              className="bienestar-contenido-pestana"
              aria-label="Servicios de Bienestar"
            >

              <div className="bienestar-titulo-seccion">
                <h3>Servicios de Bienestar</h3>

                <span>
                  Selecciona una categoría para ver sus servicios
                </span>
              </div>

              <div className="bienestar-servicios-agrupados">

                {categorias.map(
                  ([categoria, serviciosCategoria], indice) => (
                    <details
                      className="bienestar-grupo"
                      key={categoria}
                      open={undefined}
                    >
                      <summary>
                        <span className="bienestar-grupo-nombre">
                          <HeartHandshake
                            size={20}
                            aria-hidden="true"
                          />

                          {categoria}
                        </span>

                        <span className="bienestar-grupo-indicador">
                          {serviciosCategoria.length}
                          <ChevronDown
                            size={18}
                            aria-hidden="true"
                          />
                        </span>
                      </summary>

                      <div className="bienestar-grupo-contenido">
                        <div className="bienestar-servicios">

                          {serviciosCategoria.map(servicio => (
                            <article
                              className="bienestar-servicio"
                              key={servicio.id}
                            >
                              <h4>{servicio.nombre}</h4>

                              <p>
                                {servicio.descripcion}
                              </p>
                            </article>
                          ))}

                        </div>
                      </div>

                    </details>
                  )
                )}

                {categorias.length === 0 && (
                  <p>
                    Aún no hay servicios publicados.
                  </p>
                )}

              </div>

            </section>
          )}

          {/* ======================================
              PESTAÑA 2: BECAS
              ====================================== */}

          {pestanaActiva === 'becas' && (
            <section
              className="bienestar-contenido-pestana"
              aria-label="Programas de becas"
            >

              <div className="bienestar-titulo-seccion">
                <h3>Programas de becas</h3>

                <span>
                  {programasBecas.length} programas registrados
                </span>
              </div>

              <p className="bienestar-introduccion">
                Consulta la información disponible de los
                programas de becas. Puedes desplegar los
                beneficios y requisitos de cada programa.
              </p>

              <div className="bienestar-becas">

                {programasBecas.map(beca => (
                  <article
                    className="bienestar-beca"
                    key={beca.id}
                  >
                    <GraduationCap
                      size={22}
                      aria-hidden="true"
                    />

                    <h4>{beca.nombre}</h4>

                    <p>{beca.descripcion}</p>

                    <details>
                      <summary>
                        Ver beneficios y requisitos
                      </summary>

                      <strong>Beneficios</strong>

                      {Array.isArray(beca.beneficios) &&
                      beca.beneficios.length > 0 ? (
                        <ul>
                          {beca.beneficios.map(
                            (beneficio, i) => (
                              <li key={i}>
                                {beneficio}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>Beneficios por confirmar.</p>
                      )}

                      <strong>Requisitos</strong>

                      {Array.isArray(beca.requisitos) &&
                      beca.requisitos.length > 0 ? (
                        <ul>
                          {beca.requisitos.map(
                            (requisito, i) => (
                              <li key={i}>
                                {requisito}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>Requisitos por confirmar.</p>
                      )}

                    </details>
                  </article>
                ))}

                {programasBecas.length === 0 && (
                  <p>
                    Aún no hay programas de becas publicados.
                  </p>
                )}

              </div>

              <p className="bienestar-nota-becas">
                <Info
                  size={15}
                  aria-hidden="true"
                />
                Los beneficios y requisitos deben
                confirmarse con Bienestar Universitario.
              </p>

              <button
                type="button"
                className="bienestar-boton-becas"
                onClick={() => setPestanaActiva('solicitud')}
              >
                Ir a solicitud de beca
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                />
              </button>

            </section>
          )}

          {/* ======================================
              PESTAÑA 3: SOLICITUD DE BECA
              ====================================== */}

          {pestanaActiva === 'solicitud' && (
            <section
              className="bienestar-contenido-pestana"
              aria-label="Solicitud de beca"
            >

              <div className="bienestar-descarga">

                <h3>¿Quieres solicitar una beca?</h3>

                <p>
                  Elige cómo deseas completar el
                  formulario oficial REG-PS.206 de la
                  Universidad Católica de Honduras.
                </p>

                <div className="bienestar-opciones-solicitud">

                  {/* DESCARGA OFICIAL */}

                  <a
                    href="/formularios/solicitud-beca-unicah.docx"
                    download="solicitud-beca-unicah.docx"
                    className="bienestar-boton-becas"
                  >
                    <Download
                      size={17}
                      aria-hidden="true"
                    />

                    Descargar formulario vacío
                  </a>

                  {/* FORMULARIO CON LUMEN */}

                  <button
                    type="button"
                    className="bienestar-boton-becas"
                    onClick={() =>
                      setMostrarSolicitud(actual => !actual)
                    }
                    aria-expanded={mostrarSolicitud}
                  >
                    <FilePenLine
                      size={17}
                      aria-hidden="true"
                    />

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

              <p className="bienestar-nota-becas">
                El formulario completado se descarga
                como documento Word.
              </p>

            </section>
          )}

          {/* ======================================
              CONTACTO DE BIENESTAR
              ====================================== */}

          {bienestar.contacto && (
            <section className="bienestar-contacto">

              <h3>¿Necesitas orientación?</h3>

              <p>
                {bienestar.contacto.nombre?.startsWith('Lic.')
                  ? bienestar.contacto.nombre
                  : `Lic. ${bienestar.contacto.nombre || ''}`}
                {' · '}
                {bienestar.contacto.cargo}
              </p>

              {bienestar.contacto.ubicacion && (
                <div>
                  <MapPin
                    size={16}
                    aria-hidden="true"
                  />

                  <span>
                    {bienestar.contacto.ubicacion}
                  </span>
                </div>
              )}

              {bienestar.contacto.correo && (
                <div>
                  <Mail
                    size={16}
                    aria-hidden="true"
                  />

                  <a
                    href={`mailto:${bienestar.contacto.correo}`}
                  >
                    {bienestar.contacto.correo}
                  </a>
                </div>
              )}

            </section>
          )}

        </>
      )}

      {!cargando && !error && !bienestar && (
        <p>
          No hay información de Bienestar disponible.
        </p>
      )}

    </section>
  )
}

export default Bienestar
