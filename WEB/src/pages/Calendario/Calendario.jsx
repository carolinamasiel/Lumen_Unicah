
import { useState } from 'react'
import {
  CalendarDays,
  Clock,
  MapPin,
  UserRound,
  BookOpen,
  AlertCircle
} from 'lucide-react'

import './Calendario.css'

// Fechas del plan de Pastoral, III período 2026.
// Los horarios no proporcionados se mantienen por confirmar.
const actividades = [
  {
    fecha: '2026-12-01',
    titulo: 'Eucaristía con motivo de la graduación',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Liturgia',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-04',
    titulo: 'Evangelización universitaria y testimonio cristiano',
    hora: '1:00 p. m.',
    lugar: 'Área verde cerca de la cafetería',
    responsable: 'Sor Lucía',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-12-04',
    titulo: 'Taller de misiones',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Evangelización',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-05',
    titulo: 'Misión',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral de Evangelización',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-11',
    titulo: 'Un año para agradecer y crecer',
    hora: '1:00 p. m.',
    lugar: 'Aula pastoral 1212, edificio A',
    responsable: 'Sor Lucía y jóvenes del Consejo PJU',
    categoria: 'Pastoral Juvenil'
  },
  {
    fecha: '2026-12-11',
    titulo: 'Posada navideña',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Pastoral Universitaria',
    categoria: 'Pastoral general'
  },
  {
    fecha: '2026-12-18',
    titulo: 'Convivio de Adviento',
    hora: 'Por confirmar',
    lugar: 'Por confirmar',
    responsable: 'Dirección',
    categoria: 'Pastoral general'
  }
]

const actividadesSemanales = [
  {
    titulo: 'Catequesis',
    horario: 'Miércoles · 2:00 p. m. / Jueves · 3:00 p. m.',
    lugar: 'Sala de audiovisuales',
    responsable: 'Hermanas Misioneras y PhD. Ivis Romero'
  },
  {
    titulo: 'Grupo de oración «Ven y verás»',
    horario: 'Viernes · 11:00 a. m.',
    lugar: 'Por confirmar',
    responsable: 'Sor Catalina'
  }
]

const pendientes = [
  {
    titulo: 'Dramatización para la posada navideña',
    fecha: '11 de diciembre de 2026',
    descripcion:
      'Actividad pendiente de preparación por Pastoral Juvenil Universitaria.',
    hora: 'Por confirmar',
    lugar: 'Por confirmar'
  }
]

const diasSemana = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

const fechaCalendario = new Date(2026, 11, 1)
const anio = fechaCalendario.getFullYear()
const mes = fechaCalendario.getMonth()

// Convertimos el domingo de JavaScript en último día
// para que la semana comience en lunes.
const primerDia = (fechaCalendario.getDay() + 6) % 7
const cantidadDias = new Date(anio, mes + 1, 0).getDate()

const celdasCalendario = [
  ...Array(primerDia).fill(null),
  ...Array.from({ length: cantidadDias }, (_, i) => i + 1)
]

function Calendario() {
  const [vista, setVista] = useState('calendario')
  const [diaSeleccionado, setDiaSeleccionado] = useState(4)

  const obtenerFecha = dia =>
    `2026-12-${String(dia).padStart(2, '0')}`

  const actividadesDelDia = actividades.filter(
    actividad =>
      actividad.fecha === obtenerFecha(diaSeleccionado)
  )

  const tieneActividad = dia =>
    actividades.some(
      actividad => actividad.fecha === obtenerFecha(dia)
    )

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

        
{vista === 'calendario' && (
  <>
    <div className="calendario-mes">
      <h3>Diciembre 2026</h3>
      <span>III período 2026</span>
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
                aria-label={`Seleccionar ${dia} de diciembre`}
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
                onClick={() => setDiaSeleccionado(dia)}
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
          Agenda · {diaSeleccionado} de diciembre
        </h3>

        {actividadesDelDia.length === 0 ? (
          <p className="calendario-vacio">
            No hay actividades registradas para este día.
          </p>
        ) : (
          <div className="calendario-lista">
            {actividadesDelDia.map(actividad => (
              <article
                key={`${actividad.fecha}-${actividad.titulo}`}
                className="calendario-evento-lista"
              >
                <span className="calendario-tipo">
                  {actividad.categoria}
                </span>

                <h4>{actividad.titulo}</h4>

                <p>
                  <Clock size={15} />
                  {actividad.hora}
                </p>

                <p>
                  <MapPin size={15} />
                  {actividad.lugar}
                </p>

                <p>
                  <UserRound size={15} />
                  {actividad.responsable}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  </>
)}


        {vista === 'semanales' && (
          <div className="calendario-detalles">
            <h3>Actividades semanales</h3>

            {actividadesSemanales.map(actividad => (
              <article
                key={actividad.titulo}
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
                  {actividad.horario}
                </p>

                <p>
                  <MapPin size={17} />
                  {actividad.lugar}
                </p>

                <p>
                  <UserRound size={17} />
                  {actividad.responsable}
                </p>
              </article>
            ))}

            <p className="calendario-aviso">
              Horarios correspondientes al plan del
              III período 2026. Confirma su continuidad
              con Pastoral Universitaria.
            </p>
          </div>
        )}

        {vista === 'pendientes' && (
          <div className="calendario-detalles">
            <h3>Actividades pendientes</h3>

            {pendientes.map(actividad => (
              <article
                key={actividad.titulo}
                className="calendario-actividad"
              >
                <span className="calendario-categoria pendiente">
                  <AlertCircle size={14} />
                  Pendiente de preparación
                </span>

                <h4>{actividad.titulo}</h4>

                <p>{actividad.descripcion}</p>
                <p>Fecha: {actividad.fecha}</p>
                <p>Hora: {actividad.hora}</p>
                <p>Lugar: {actividad.lugar}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <p className="calendario-aviso">
        Programación del III período 2026. Las actividades
        pueden estar sujetas a cambios; confirma los
        detalles con Pastoral Universitaria.
      </p>
    </section>
  )
}

export default Calendario
