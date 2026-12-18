
import { useEffect, useState, useRef } from 'react'

import { obtenerPeriodos } from '../../api/periodos.api'

import {
  obtenerActividades,
  crearActividad,
  actualizarActividad,
  cancelarActividad
} from '../../api/actividades.api'

import './ActividadesAdmin.css'
import ImportarCalendario from './ImportarCalendario'

const formularioInicial = {
  id_periodo: '',
  titulo: '',
  descripcion: '',
  fecha: '',
  hora: '',
  lugar: '',
  responsable: '',
  categoria: '',
  estado: 'programada'
}

const estados = [
  'programada',
  'confirmada',
  'realizada',
  'cancelada'
]

function ActividadesAdmin({ token, alCambiar }) {
  const [periodos, setPeriodos] = useState([])
  const [idPeriodo, setIdPeriodo] = useState('')
  const [actividades, setActividades] = useState([])

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const [formulario, setFormulario] = useState(formularioInicial)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [mostrarImportacion, setMostrarImportacion] = useState(false)
  const [idEdicion, setIdEdicion] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const formularioRef = useRef(null)

  // Cargar períodos académicos
  useEffect(() => {
    let vigente = true

    async function cargarPeriodos() {
      try {
        const datos = await obtenerPeriodos(token)

        if (!vigente) return

        setPeriodos(datos)

        const activo = datos.find(periodo => periodo.activo)

        setIdPeriodo(
          String(activo?.id_periodo || datos[0]?.id_periodo || '')
        )

        if (!datos.length) {
          setCargando(false)
        }

      } catch (error) {
        if (vigente) {
          setError(error.message)
          setCargando(false)
        }
      }
    }

    cargarPeriodos()

    return () => {
      vigente = false
    }
  }, [token])

  // Cargar actividades del período seleccionado
  useEffect(() => {
    if (!idPeriodo) return

    let vigente = true

    async function cargarActividades() {
      setCargando(true)
      setError('')
      setActividades([])

      try {
        const datos = await obtenerActividades(token, idPeriodo)

        if (vigente) {
          setActividades(datos)
        }

      } catch (error) {
        if (vigente) {
          setError(error.message)
        }

      } finally {
        if (vigente) {
          setCargando(false)
        }
      }
    }

    cargarActividades()

    return () => {
      vigente = false
    }
  }, [token, idPeriodo, recarga])

  // Mostrar el formulario dentro del área visible
  useEffect(() => {
    if (mostrarFormulario) {
      formularioRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }
  }, [mostrarFormulario])

  function nuevaActividad() {
    setFormulario({
      ...formularioInicial,
      id_periodo: idPeriodo
    })

    setIdEdicion(null)
    setError('')
    setMensaje('')
    setMostrarFormulario(true)
  }

  function editarActividad(actividad) {
    setFormulario({
      id_periodo: String(actividad.id_periodo),
      titulo: actividad.titulo,
      descripcion: actividad.descripcion || '',
      fecha: actividad.fecha,
      hora: actividad.hora || '',
      lugar: actividad.lugar || '',
      responsable: actividad.responsable || '',
      categoria: actividad.categoria,
      estado: actividad.estado
    })

    setIdEdicion(actividad.id_actividad)
    setError('')
    setMensaje('')
    setMostrarFormulario(true)
  }

  function cerrarFormulario() {
    setMostrarFormulario(false)
    setIdEdicion(null)
    setFormulario(formularioInicial)
  }

  function cambiarCampo(evento) {
    const { name, value } = evento.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  async function guardarActividad(evento) {
    evento.preventDefault()

    if (guardando) return

    setError('')
    setMensaje('')

    if (
      !formulario.id_periodo ||
      formulario.titulo.trim().length < 3 ||
      !formulario.fecha ||
      !formulario.categoria.trim()
    ) {
      setError('Completa los campos obligatorios.')
      return
    }

    setGuardando(true)

    try {
      const datos = {
        ...formulario,
        id_periodo: Number(formulario.id_periodo),
        titulo: formulario.titulo.trim(),
        categoria: formulario.categoria.trim()
      }

      if (idEdicion !== null) {
        await actualizarActividad(token, idEdicion, datos)

        setMensaje('Actividad actualizada correctamente.')

      } else {
        await crearActividad(token, datos)

        setMensaje('Actividad registrada correctamente.')
      }

      setIdPeriodo(String(datos.id_periodo))
      cerrarFormulario()
      setRecarga(valor => valor + 1)
      alCambiar?.()

    } catch (error) {
      setError(error.message)

    } finally {
      setGuardando(false)
    }
  }

  async function confirmarCancelacion(actividad) {
    if (guardando) return

    const confirmar = window.confirm(
      `¿Deseas cancelar "${actividad.titulo}"? ` +
      'La actividad se conservará en el historial.'
    )

    if (!confirmar) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      await cancelarActividad(token, actividad.id_actividad)

      setMensaje('Actividad cancelada correctamente.')
      setRecarga(valor => valor + 1)
      alCambiar?.()

    } catch (error) {
      setError(error.message)

    } finally {
      setGuardando(false)
    }
  }

  const textoBusqueda = busqueda.trim().toLowerCase()

  const actividadesFiltradas = actividades.filter(actividad => {
    const texto = [
      actividad.titulo,
      actividad.descripcion,
      actividad.categoria,
      actividad.lugar,
      actividad.responsable,
      actividad.fecha
    ].join(' ').toLowerCase()

    const coincideBusqueda = texto.includes(textoBusqueda)

    const coincideEstado =
      filtroEstado === 'todos' ||
      actividad.estado === filtroEstado

    return coincideBusqueda && coincideEstado
  })

  const categorias = [
    ...new Set(
      actividades.map(actividad => actividad.categoria).filter(Boolean)
    )
  ].sort()

  const totalConfirmadas = actividades.filter(
    actividad => actividad.estado === 'confirmada'
  ).length

  const totalCanceladas = actividades.filter(
    actividad => actividad.estado === 'cancelada'
  ).length

  function formatoFecha(fecha) {
    if (!fecha) return 'Por confirmar'

    return fecha.split('-').reverse().join('/')
  }

  return (
    <section className="lumen-actividades">

      <header className="la-encabezado">
        <div>
          <h2>Actividades del calendario</h2>
          <p>
            Gestiona la programación institucional de LUMEN.
          </p>
        </div>

        <div className="la-importar-acciones">
          <button
            type="button"
            className="la-secundario"
            disabled={!idPeriodo || cargando || guardando || mostrarFormulario || mostrarImportacion}
            onClick={() => {
              setError('')
              setMensaje('')
              setMostrarImportacion(true)
            }}
          >
            Importar calendario
          </button>

        <button
          type="button"
          className="la-primario"
          onClick={nuevaActividad}
          disabled={
            !idPeriodo ||
            cargando ||
            guardando ||
            mostrarFormulario || mostrarImportacion
          }
        >
          + Nueva actividad
        </button>
        </div>
      </header>

      <div className="la-periodo">
        <label htmlFor="la-periodo-filtro">
          Período académico
        </label>

        <select
          id="la-periodo-filtro"
          value={idPeriodo}
          disabled={guardando || mostrarFormulario || mostrarImportacion}
          onChange={evento => {
            setActividades([])
            setCargando(true)
            setIdPeriodo(evento.target.value)
            setBusqueda('')
            setFiltroEstado('todos')
            setMensaje('')
          }}
        >
          {!periodos.length && (
            <option value="">Sin períodos disponibles</option>
          )}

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

      <div className="la-resumen">
        <div className="la-metrica">
          <span>Actividades registradas</span>
          <strong>{cargando ? '—' : actividades.length}</strong>
        </div>

        <div className="la-metrica">
          <span>Confirmadas</span>
          <strong>{cargando ? '—' : totalConfirmadas}</strong>
        </div>

        <div className="la-metrica">
          <span>Canceladas</span>
          <strong>{cargando ? '—' : totalCanceladas}</strong>
        </div>
      </div>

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

      {mostrarImportacion && (
        <ImportarCalendario
          token={token}
          idPeriodo={idPeriodo}
          nombrePeriodo={periodos.find(p => String(p.id_periodo) === idPeriodo)?.nombre || ''}
          alCerrar={() => setMostrarImportacion(false)}
          alImportar={resultado => {
            setMostrarImportacion(false)
            setMensaje(
              resultado.insertadas + ' actividades importadas. ' +
              resultado.duplicadas + ' duplicadas omitidas.'
            )
            setRecarga(valor => valor + 1)
            alCambiar?.()
          }}
        />
      )}

      {mostrarFormulario && (
        <div className="la-panel" ref={formularioRef}>

          <h3>
            {idEdicion !== null
              ? 'Editar actividad'
              : 'Nueva actividad'}
          </h3>

          <form
            className="la-formulario"
            onSubmit={guardarActividad}
          >
            <fieldset disabled={guardando}>

              <label>
                Período académico *
                <select
                  name="id_periodo"
                  value={formulario.id_periodo}
                  onChange={cambiarCampo}
                  required
                >
                  {periodos.map(periodo => (
                    <option
                      key={periodo.id_periodo}
                      value={periodo.id_periodo}
                    >
                      {periodo.nombre}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Título de la actividad *
                <input
                  name="titulo"
                  value={formulario.titulo}
                  onChange={cambiarCampo}
                  maxLength={250}
                  minLength={3}
                  required
                />
              </label>

              <label>
                Descripción
                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={cambiarCampo}
                  maxLength={5000}
                  rows={4}
                />
              </label>

              <div className="la-campos">

                <label>
                  Fecha *
                  <input
                    type="date"
                    name="fecha"
                    value={formulario.fecha}
                    onChange={cambiarCampo}
                    required
                  />
                </label>

                <label>
                  Hora
                  <input
                    name="hora"
                    placeholder="Ej. 1:00 PM"
                    value={formulario.hora}
                    onChange={cambiarCampo}
                    maxLength={100}
                  />
                </label>

                <label>
                  Lugar
                  <input
                    name="lugar"
                    value={formulario.lugar}
                    onChange={cambiarCampo}
                    maxLength={250}
                  />
                </label>

                <label>
                  Responsable
                  <input
                    name="responsable"
                    value={formulario.responsable}
                    onChange={cambiarCampo}
                    maxLength={250}
                  />
                </label>

                <label>
                  Categoría *
                  <input
                    name="categoria"
                    list="la-categorias"
                    value={formulario.categoria}
                    onChange={cambiarCampo}
                    maxLength={100}
                    required
                  />

                  <datalist id="la-categorias">
                    {categorias.map(categoria => (
                      <option
                        key={categoria}
                        value={categoria}
                      />
                    ))}
                  </datalist>
                </label>

                <label>
                  Estado
                  <select
                    name="estado"
                    value={formulario.estado}
                    onChange={cambiarCampo}
                  >
                    {estados.map(estado => (
                      <option key={estado} value={estado}>
                        {estado}
                      </option>
                    ))}
                  </select>
                </label>

              </div>

              <div className="la-acciones">
                <button
                  type="button"
                  className="la-secundario"
                  onClick={cerrarFormulario}
                >
                  Cerrar
                </button>

                <button
                  type="submit"
                  className="la-primario"
                >
                  {guardando
                    ? 'Guardando...'
                    : 'Guardar actividad'}
                </button>
              </div>

            </fieldset>
          </form>
        </div>
      )}

      <div className="la-panel">

        <div className="la-listado-titulo">
          <h3>Programación de actividades</h3>

          <span>
            {actividadesFiltradas.length} de {actividades.length}
          </span>
        </div>

        <div className="la-filtros">

          <input
            type="search"
            aria-label="Buscar actividades"
            placeholder="Buscar actividad, lugar o responsable..."
            value={busqueda}
            onChange={evento => setBusqueda(evento.target.value)}
          />

          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={evento => setFiltroEstado(evento.target.value)}
          >
            <option value="todos">Todos los estados</option>

            {estados.map(estado => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>

        </div>

        {cargando ? (
          <p className="la-vacio">Cargando actividades...</p>

        ) : actividadesFiltradas.length === 0 ? (
          <p className="la-vacio">
            No se encontraron actividades.
          </p>

        ) : (
          <div className="la-listado">

            {actividadesFiltradas.map(actividad => (
              <article
                className="la-actividad"
                key={actividad.id_actividad}
              >
                <div className="la-fecha">
                  {formatoFecha(actividad.fecha)}
                </div>

                <div className="la-informacion">

                  <span className="la-categoria">
                    {actividad.categoria}
                  </span>

                  <h4>{actividad.titulo}</h4>

                  {actividad.descripcion && (
                    <p>{actividad.descripcion}</p>
                  )}

                  <div className="la-detalles">
                    <span>Hora: {actividad.hora || 'Por confirmar'}</span>

                    <span>
                      Lugar: {actividad.lugar || 'Por confirmar'}
                    </span>

                    <span>
                      Responsable: {actividad.responsable || 'Por confirmar'}
                    </span>
                  </div>

                </div>

                <div className="la-opciones">

                  <span className={`la-estado ${actividad.estado}`}>
                    {actividad.estado}
                  </span>

                  <button
                    type="button"
                    className="la-secundario"
                    onClick={() => editarActividad(actividad)}
                    disabled={guardando || mostrarFormulario || mostrarImportacion}
                  >
                    Editar
                  </button>

                  {actividad.estado !== 'cancelada' && (
                    <button
                      type="button"
                      className="la-cancelar"
                      onClick={() => confirmarCancelacion(actividad)}
                      disabled={guardando || mostrarFormulario || mostrarImportacion}
                    >
                      Cancelar
                    </button>
                  )}

                </div>
              </article>
            ))}

          </div>
        )}

      </div>
    </section>
  )
}

export default ActividadesAdmin
