
import { useEffect, useState } from 'react'
import { Users, Clock, MapPin } from 'lucide-react'
import { obtenerGrupos } from '../../api/grupos.api'
import './Grupos.css'

function Grupos() {
  const [grupos, setGrupos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarGrupos() {
      try {
        const resultado = await obtenerGrupos(controlador.signal)

        if (!controlador.signal.aborted) {
          setGrupos(resultado)
        }
      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error('Error al cargar grupos:', err)
          setError('No se pudieron cargar los grupos.')
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarGrupos()

    return () => controlador.abort()
  }, [])

  return (
    <section className="grupos-pagina">
      <header className="grupos-encabezado">
        <h2>Grupos y comunidades</h2>
        <p>Conoce los grupos de Pastoral Universitaria.</p>
      </header>

      {cargando && <p>Cargando grupos...</p>}

      {error && <p role="alert">{error}</p>}

      {!cargando && !error && (
        <div className="grupos-cuadricula">
          {grupos.map((grupo) => (
            <article className="grupos-tarjeta" key={grupo.id}>
              <Users size={30} className="grupos-icono" />

              <h3>{grupo.nombre}</h3>
              <p>{grupo.descripcion}</p>

              <div className="grupos-detalles">
                <span>
                  <Clock size={16} />
                  {grupo.horario || 'Horario por confirmar'}
                </span>

                <span>
                  <MapPin size={16} />
                  {grupo.lugar || 'Lugar por confirmar'}
                </span>
              </div>
            </article>
          ))}

          {grupos.length === 0 && (
            <p>Aún no hay grupos disponibles.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default Grupos
