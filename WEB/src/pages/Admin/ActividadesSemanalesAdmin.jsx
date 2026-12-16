import { useEffect, useRef, useState } from 'react'

import {
  Clock,
  Plus,
  Pencil,
  MapPin,
  UserRound,
  Power,
  RefreshCw
} from 'lucide-react'

import { obtenerPeriodos } from '../../api/periodos.api'

import {
  obtenerActividadesSemanales,
  crearActividadSemanal,
  actualizarActividadSemanal,
  cambiarEstadoActividadSemanal
} from '../../api/actividadesSemanales.api'

import './ActividadesAdmin.css'

const formularioVacio = {
  titulo: '',
  horario: '',
  lugar: '',
  responsable: ''
}

function ActividadesSemanalesAdmin({ token, alCambiar }) {

  const [periodos, setPeriodos] = useState([])
  const [idPeriodo, setIdPeriodo] = useState('')
  const [actividades, setActividades] = useState([])

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const [formulario, setFormulario] = useState(null)
  const [editando, setEditando] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const formularioRef = useRef(null)

  const ocupado = cargando || guardando
  const formularioAbierto = formulario !== null

  // Cargar períodos y actividades semanales

  useEffect(() => {
    let vigente = true

    async function cargar() {

      setCargando(true)
      setError('')

      try {
        const [datosPeriodos, datosActividades] =
          await Promise.all([
            obtenerPeriodos(token),
            obtenerActividadesSemanales(token)
          ])

        if (
          !Array.isArray(datosPeriodos) ||
          !Array.isArray(datosActividades)
        ) {
          throw new Error('La respuesta de la API no es válida.')
        }

        if (!vigente) return

        setPeriodos(datosPeriodos)
        setActividades(datosActividades)

        setIdPeriodo(anterior => {
          const existe = datosPeriodos.some(
            p => String(p.id_periodo) === anterior
          )

          if (existe) return anterior

          const activo = datosPeriodos.find(p => p.activo)

          return String(
            activo?.id_periodo ??
            datosPeriodos[0]?.id_periodo ??
            ''
          )
        })

      } catch (e) {
        if (vigente) {
          setActividades([])
          setError(e.message)
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()

    return () => {
      vigente = false
    }

  }, [token, recarga])

  // Mostrar el formulario al editar

  useEffect(() => {
    if (formularioAbierto) {
      formularioRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      })
    }
  }, [formularioAbierto, editando])

  // Actividades del período seleccionado

  const actividadesPeriodo = actividades.filter(
    a => String(a.id_periodo) === idPeriodo
  )

  const activas = actividadesPeriodo.filter(a => a.activo)
  const inactivas = actividadesPeriodo.filter(a => !a.activo)

  // Buscador y filtro por estado

  const visibles = actividadesPeriodo.filter(actividad => {

    const coincideBusqueda = [
      actividad.titulo,
      actividad.horario,
      actividad.lugar,
      actividad.responsable
    ].some(valor =>
      String(valor ?? '')
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase())
    )

    const coincideEstado =
      filtroEstado === 'todos' ||
      (filtroEstado === 'activas' && actividad.activo) ||
      (filtroEstado === 'inactivas' && !actividad.activo)

    return coincideBusqueda && coincideEstado
  })

  // Abrir formulario de creación o edición

  function abrirFormulario(actividad = null) {

    setError('')
    setMensaje('')

    setEditando(
      actividad?.id_actividad_semanal ?? null
    )

    setFormulario(
      actividad
        ? {
            titulo: actividad.titulo || '',
            horario: actividad.horario || '',
            lugar: actividad.lugar || '',
            responsable: actividad.responsable || ''
          }
        : { ...formularioVacio }
    )
  }

  function cerrarFormulario() {
    setFormulario(null)
    setEditando(null)
    setError('')
  }

  function cambiarCampo(e) {

    const { name, value } = e.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  // Guardar actividad

  async function guardar(e) {

    e.preventDefault()

    if (ocupado || !formulario || !idPeriodo) return

    setError('')
    setMensaje('')

    const datos = {
      id_periodo: Number(idPeriodo),
      titulo: formulario.titulo.trim(),
      horario: formulario.horario.trim(),
      lugar: formulario.lugar.trim(),
      responsable: formulario.responsable.trim()
    }

    if (
      datos.titulo.length < 3 ||
      !datos.horario ||
      !datos.lugar ||
      !datos.responsable
    ) {
      setError('Completa correctamente todos los campos.')
      return
    }

    setGuardando(true)

    try {

      if (editando === null) {

        await crearActividadSemanal(token, datos)

        setMensaje(
          'Actividad semanal registrada correctamente.'
        )

      } else {

        await actualizarActividadSemanal(
          token,
          editando,
          datos
        )

        setMensaje(
          'Actividad semanal actualizada correctamente.'
        )
      }

      setFormulario(null)
      setEditando(null)
      setRecarga(v => v + 1)

      alCambiar?.()

    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  // Activar o desactivar actividades

  async function cambiarEstado(actividad) {

    if (ocupado || formularioAbierto) return

    const nuevoEstado = !actividad.activo

    const confirmar = window.confirm(
      `¿Deseas ${nuevoEstado ? 'activar' : 'desactivar'} la actividad "${actividad.titulo}"?`
    )

    if (!confirmar) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {

      await cambiarEstadoActividadSemanal(
        token,
        actividad.id_actividad_semanal,
        nuevoEstado
      )

      setMensaje(
        nuevoEstado
          ? 'Actividad activada correctamente.'
          : 'Actividad desactivada correctamente.'
      )

      setRecarga(v => v + 1)
      alCambiar?.()

    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  return (

    <section className="lumen-actividades">

      {/* Encabezado */}

      <header className="la-encabezado">

        <div>
          <h2>Programación semanal</h2>

          <p>
            Administra reuniones, horarios y actividades recurrentes.
          </p>
        </div>

        <button
          type="button"
          className="la-primario"
          disabled={ocupado || !idPeriodo || formularioAbierto}
          onClick={() => abrirFormulario()}
        >
          <Plus size={18} />
          Nueva actividad
        </button>

      </header>

      {/* Selector de período */}

      <div className="la-periodo">

        <label htmlFor="periodo-semanal">
          Período académico
        </label>

        <select
          id="periodo-semanal"
          value={idPeriodo}
          disabled={ocupado || formularioAbierto}
          onChange={e => {
            setIdPeriodo(e.target.value)
            setBusqueda('')
            setFiltroEstado('todos')
            setMensaje('')
          }}
        >

          <option value="" disabled>
            Selecciona un período
          </option>

          {periodos.map(periodo => (

            <option
              key={periodo.id_periodo}
              value={periodo.id_periodo}
            >
              {periodo.nombre}
              {periodo.activo ? ' — Activo' : ''}
            </option>

          ))}

        </select>

      </div>

      {/* Indicadores */}

      <div className="la-resumen">

        <div className="la-metrica">
          <span>Actividades registradas</span>
          <strong>{actividadesPeriodo.length}</strong>
        </div>

        <div className="la-metrica">
          <span>Actividades activas</span>
          <strong>{activas.length}</strong>
        </div>

        <div className="la-metrica">
          <span>Actividades inactivas</span>
          <strong>{inactivas.length}</strong>
        </div>

      </div>

      {/* Mensajes */}

      {error && (
        <div className="la-mensaje la-error" role="alert">
          {error}
        </div>
      )}

      {mensaje && (
        <div className="la-mensaje la-exito" role="status">
          {mensaje}
        </div>
      )}

      {/* Formulario */}

      {formulario && (

        <div className="la-panel" ref={formularioRef}>

          <h3>
            {editando === null
              ? 'Nueva actividad semanal'
              : 'Editar actividad semanal'}
          </h3>

          <form
            className="la-formulario"
            onSubmit={guardar}
          >

            <div className="la-campos">

              <label>
                Nombre de la actividad

                <input
                  name="titulo"
                  value={formulario.titulo}
                  onChange={cambiarCampo}
                  placeholder="Ej. Grupo de oración"
                  minLength={3}
                  maxLength={250}
                  disabled={guardando}
                  required
                />
              </label>

              <label>
                Día y horario

                <input
                  name="horario"
                  value={formulario.horario}
                  onChange={cambiarCampo}
                  placeholder="Ej. Viernes · 11:00 a. m."
                  maxLength={250}
                  disabled={guardando}
                  required
                />
              </label>

              <label>
                Lugar

                <input
                  name="lugar"
                  value={formulario.lugar}
                  onChange={cambiarCampo}
                  placeholder="Ej. Aula Pastoral"
                  maxLength={250}
                  disabled={guardando}
                  required
                />
              </label>

              <label>
                Responsable

                <input
                  name="responsable"
                  value={formulario.responsable}
                  onChange={cambiarCampo}
                  placeholder="Nombre del responsable"
                  maxLength={250}
                  disabled={guardando}
                  required
                />
              </label>

            </div>

            <div className="la-acciones">

              <button
                type="button"
                className="la-secundario"
                disabled={guardando}
                onClick={cerrarFormulario}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="la-primario"
                disabled={guardando}
              >
                {guardando
                  ? 'Guardando...'
                  : 'Guardar actividad'}
              </button>

            </div>

          </form>

        </div>

      )}

      {/* Listado */}

      <div className="la-panel">

        <div className="la-listado-titulo">

          <div>
            <h3>Actividades semanales</h3>

            <p>
              {visibles.length} de {actividadesPeriodo.length}
              {' actividades'}
            </p>
          </div>

          <button
            type="button"
            className="la-secundario"
            disabled={ocupado || formularioAbierto}
            onClick={() => setRecarga(v => v + 1)}
          >
            <RefreshCw size={15} />
            Actualizar
          </button>

        </div>

        <div className="la-filtros">

          <input
            type="search"
            aria-label="Buscar actividad semanal"
            placeholder="Buscar actividad, lugar o responsable..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
          >
            <option value="todos">Todos los estados</option>
            <option value="activas">Activas</option>
            <option value="inactivas">Inactivas</option>
          </select>

        </div>

        {cargando ? (

          <p className="la-vacio">
            Cargando actividades semanales...
          </p>

        ) : visibles.length === 0 ? (

          <p className="la-vacio">
            No se encontraron actividades semanales.
          </p>

        ) : (

          <div className="la-listado">

            {visibles.map(actividad => (

              <article
                className="la-actividad"
                key={actividad.id_actividad_semanal}
              >

                <div className="la-fecha">
                  <Clock size={25} />
                </div>

                <div className="la-informacion">

                  <h3>{actividad.titulo}</h3>

                  <strong>
                    {actividad.horario}
                  </strong>

                  <div className="la-detalles">

                    <span>
                      <MapPin size={13} />{' '}
                      {actividad.lugar || 'Por confirmar'}
                    </span>

                    <span>
                      <UserRound size={13} />{' '}
                      {actividad.responsable || 'Por confirmar'}
                    </span>

                  </div>

                </div>

                <div className="la-opciones">

                  <span
                    className={`la-estado ${
                      actividad.activo
                        ? 'confirmada'
                        : 'realizada'
                    }`}
                  >
                    {actividad.activo ? 'Activa' : 'Inactiva'}
                  </span>

                  <button
                    type="button"
                    className="la-secundario"
                    disabled={ocupado || formularioAbierto}
                    onClick={() => abrirFormulario(actividad)}
                  >
                    <Pencil size={15} />
                    Editar
                  </button>

                  <button
                    type="button"
                    className={
                      actividad.activo
                        ? 'la-cancelar'
                        : 'la-secundario'
                    }
                    disabled={ocupado || formularioAbierto}
                    onClick={() => cambiarEstado(actividad)}
                  >
                    <Power size={15} />

                    {actividad.activo
                      ? 'Desactivar'
                      : 'Activar'}
                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </div>

    </section>

  )
}

export default ActividadesSemanalesAdmin