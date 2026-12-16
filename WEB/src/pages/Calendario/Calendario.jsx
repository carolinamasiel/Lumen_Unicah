import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Clock,
  MapPin,
  UserRound,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import './Calendario.css'

const diasSemana = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

const meses = [
  'enero', 'febrero', 'marzo', 'abril',
  'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'
]

const datosVacios = {
  periodo: 'Sin período activo',
  actividades: [],
  actividadesSemanales: [],
  pendientes: []
}

// Fecha actual del campus, independientemente de la zona del dispositivo.
function obtenerFechaActual() {
  const partes = new Intl.DateTimeFormat('es-HN', {
    timeZone: 'America/Tegucigalpa',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(new Date())

  const valor = tipo => Number(partes.find(parte => parte.type === tipo).value)

  return {
    anio: valor('year'),
    mesActual: valor('month') - 1,
    diaSeleccionado: valor('day')
  }
}

function Calendario() {
  const [vista, setVista] = useState('calendario')
  const [fechaVista, setFechaVista] = useState(obtenerFechaActual)
  const { anio, mesActual, diaSeleccionado } = fechaVista

  const setDiaSeleccionado = dia => {
    setFechaVista(anterior => ({ ...anterior, diaSeleccionado: dia }))
  }

  const [calendario, setCalendario] = useState(datosVacios)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarCalendario() {
      try {
        const respuesta = await fetch('/api/calendario', {
          signal: controlador.signal
        })

        if (!respuesta.ok) {
          throw new Error(
            `Error HTTP ${respuesta.status}`
          )
        }

        const resultado = await respuesta.json()

        if (
          !resultado ||
          !Array.isArray(resultado.actividades) ||
          !Array.isArray(resultado.actividadesSemanales) ||
          !Array.isArray(resultado.pendientes)
        ) {
          throw new Error(
            'El calendario recibido no tiene el formato esperado.'
          )
        }

        if (!controlador.signal.aborted) {
          setCalendario({
            periodo: resultado.periodo || 'Sin período activo',
            actividades: resultado.actividades,
            actividadesSemanales: resultado.actividadesSemanales,
            pendientes: resultado.pendientes
          })
          setError('')
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error('Error al cargar el calendario:', err)
          setError(
            'No se pudieron cargar las actividades. Comprueba que el servidor esté funcionando.'
          )
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarCalendario()

    return () => controlador.abort()
  }, [])

  const nombreMes = meses[mesActual]
  const mesTitulo =
    nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1)

  const fechaCalendario = new Date(anio, mesActual, 1)

  // Convertir domingo en último día de la semana.
  const primerDia = (fechaCalendario.getDay() + 6) % 7

  const cantidadDias = new Date(
    anio,
    mesActual + 1,
    0
  ).getDate()

  const celdasCalendario = [
    ...Array(primerDia).fill(null),
    ...Array.from(
      { length: cantidadDias },
      (_, indice) => indice + 1
    )
  ]

  const obtenerFecha = dia =>
    `${anio}-${String(mesActual + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`

  const actividadesDelDia = calendario.actividades.filter(
    actividad =>
      actividad.fecha === obtenerFecha(diaSeleccionado)
  )

  const tieneActividad = dia =>
    calendario.actividades.some(
      actividad => actividad.fecha === obtenerFecha(dia)
    )

  const cambiarMes = direccion => {
    setFechaVista(anterior => {
      const siguiente = new Date(
        anterior.anio,
        anterior.mesActual + direccion,
        1
      )

      return {
        anio: siguiente.getFullYear(),
        mesActual: siguiente.getMonth(),
        diaSeleccionado: 1
      }
    })
  }

  return (
    <section className="calendario-pagina">
      <header className="calendario-hero">
        <div className="calendario-hero-texto">
          <span className="calendario-hero-etiqueta">
            LUMEN UNICAH / CAMPUS SANTIAGO APÓSTOL
          </span>

          <h2>Calendario de actividades</h2>

          <p>
            Encuentra las actividades de Bienestar y
            Pastoral Universitaria.
          </p>
        </div>

        <div className="calendario-hero-icono">
          <CalendarDays size={28} aria-hidden="true" />
        </div>
      </header>

      <div className="calendario-panel">
        <div
          className="calendario-pestanas"
          role="group"
          aria-label="Vistas del calendario"
        >
          <button
            type="button"
            className={vista === 'calendario' ? 'activo' : ''}
            onClick={() => setVista('calendario')}
          >
            Calendario
          </button>

          <button
            type="button"
            className={vista === 'semanales' ? 'activo' : ''}
            onClick={() => setVista('semanales')}
          >
            Semanales
          </button>

          <button
            type="button"
            className={vista === 'pendientes' ? 'activo' : ''}
            onClick={() => setVista('pendientes')}
          >
            Pendientes
          </button>
        </div>

        {cargando && (
          <p
            className="calendario-aviso"
            role="status"
          >
            Cargando actividades del calendario...
          </p>
        )}

        {error && (
          <p
            className="calendario-aviso"
            role="alert"
          >
            {error}
          </p>
        )}

        {!cargando && !error && (
          <>
            {vista === 'calendario' && (
              <>
                <div className="calendario-mes">
                  <div className="calendario-navegacion">
                    <button
                      type="button"
                      onClick={() => cambiarMes(-1)}
                      aria-label="Mes anterior"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <h3>
                      {mesTitulo} {anio}
                    </h3>

                    <button
                      type="button"
                      onClick={() => cambiarMes(1)}
                      aria-label="Mes siguiente"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  <span>{calendario.periodo}</span>
                </div>

                <div className="calendario-distribucion">
                  {/* CALENDARIO A LA IZQUIERDA */}
                  <div className="calendario-columna-mes">
                    <div className="calendario-cuadricula">
                      {diasSemana.map((nombre, indice) => (
                        <div
                          key={`dia-${indice}`}
                          className="calendario-dia-semana"
                        >
                          {nombre}
                        </div>
                      ))}

                      {celdasCalendario.map((dia, indice) =>
                        dia === null ? (
                          <div
                            key={`vacio-${indice}`}
                            className="calendario-celda-vacia"
                          />
                        ) : (
                          <button
                            key={dia}
                            type="button"
                            aria-label={`Seleccionar ${dia} de ${nombreMes}`}
                            aria-pressed={diaSeleccionado === dia}
                            className={[
                              'calendario-dia',
                              diaSeleccionado === dia
                                ? 'seleccionado'
                                : '',
                              tieneActividad(dia)
                                ? 'con-actividad'
                                : ''
                            ].join(' ')}
                            onClick={() =>
                              setDiaSeleccionado(dia)
                            }
                          >
                            <span>{dia}</span>

                            {tieneActividad(dia) && (
                              <span
                                className="calendario-punto"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )
                      )}
                    </div>

                    <p className="calendario-leyenda">
                      <span className="calendario-punto" />
                      Días con actividades programadas
                    </p>
                  </div>

                  {/* AGENDA A LA DERECHA */}
                  <div className="calendario-agenda-lateral">
                    <h3>
                      Agenda · {diaSeleccionado} de {nombreMes}
                    </h3>

                    {actividadesDelDia.length === 0 ? (
                      <p className="calendario-vacio">
                        No hay actividades registradas
                        para este día.
                      </p>
                    ) : (
                      <div className="calendario-lista">
                        {actividadesDelDia.map(
                          (actividad, indice) => (
                            <article
                              key={`${actividad.fecha}-${actividad.titulo}-${indice}`}
                              className="calendario-evento-lista"
                            >
                              <span className="calendario-tipo">
                                {actividad.categoria}
                              </span>

                              <h4>{actividad.titulo}</h4>

                              <p>
                                <Clock size={15} />
                                {actividad.hora || 'Por confirmar'}
                              </p>

                              <p>
                                <MapPin size={15} />
                                {actividad.lugar || 'Por confirmar'}
                              </p>

                              <p>
                                <UserRound size={15} />
                                {actividad.responsable || 'Por confirmar'}
                              </p>
                            </article>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {vista === 'semanales' && (
              <div className="calendario-detalles">
                <h3>Actividades semanales</h3>

                {calendario.actividadesSemanales.length === 0 ? (
                  <p>No hay actividades semanales registradas.</p>
                ) : (
                  calendario.actividadesSemanales.map(
                    (actividad, indice) => (
                      <article
                        key={`${actividad.titulo}-${indice}`}
                        className="calendario-actividad"
                      >
                        <span className="calendario-categoria">
                          Actividad continua
                        </span>

                        <h4>
                          <BookOpen size={19} />
                          {actividad.titulo}
                        </h4>

                        <p>
                          <Clock size={17} />
                          {actividad.horario || 'Por confirmar'}
                        </p>

                        <p>
                          <MapPin size={17} />
                          {actividad.lugar || 'Por confirmar'}
                        </p>

                        <p>
                          <UserRound size={17} />
                          {actividad.responsable || 'Por confirmar'}
                        </p>
                      </article>
                    )
                  )
                )}

                <p className="calendario-aviso">
                  Horarios del período: {calendario.periodo}.
                  Confirma su continuidad
                  con Pastoral Universitaria.
                </p>
              </div>
            )}

            {vista === 'pendientes' && (
              <div className="calendario-detalles">
                <h3>Actividades pendientes</h3>

                {calendario.pendientes.length === 0 ? (
                  <p>No hay actividades pendientes registradas.</p>
                ) : (
                  calendario.pendientes.map(
                    (actividad, indice) => (
                      <article
                        key={`${actividad.titulo}-${indice}`}
                        className="calendario-actividad"
                      >
                        <span className="calendario-categoria pendiente">
                          <AlertCircle size={14} />
                          Pendiente de preparación
                        </span>

                        <h4>{actividad.titulo}</h4>

                        <p>{actividad.descripcion}</p>
                        <p>Fecha: {actividad.fecha}</p>
                        <p>Hora: {actividad.hora || 'Por confirmar'}</p>
                        <p>Lugar: {actividad.lugar || 'Por confirmar'}</p>
                      </article>
                    )
                  )
                )}
              </div>
            )}
          </>
        )}
      </div>

      <p className="calendario-aviso">
        Período del calendario: {calendario.periodo}.
        Las actividades registradas no confirman
        necesariamente su realización y pueden
        haber estado sujetas a cambios.
        Confirma los detalles con Pastoral Universitaria.
      </p>
    </section>
  )
}

export default Calendario
