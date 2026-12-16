import { useEffect, useRef, useState } from 'react'

import {
  Users,
  Church,
  HeartHandshake,
  Plus,
  Pencil,
  Clock,
  MapPin,
  UserRound,
  Power,
  RefreshCw
} from 'lucide-react'

import {
  obtenerGruposAdmin,
  crearGrupo,
  actualizarGrupo,
  cambiarEstadoGrupo
} from '../../api/gruposAdmin.api'

import './ActividadesAdmin.css'

const formularioVacio = {
  nombre: '',
  area: 'Pastoral',
  descripcion: '',
  horario: '',
  lugar: '',
  encargado: '',
  inscripcion: ''
}

function GruposAdmin({ token }) {

  const [grupos, setGrupos] = useState([])

  const [busqueda, setBusqueda] = useState('')
  const [area, setArea] = useState('todos')
  const [estado, setEstado] = useState('todos')

  const [formulario, setFormulario] = useState(null)
  const [editando, setEditando] = useState(null)

  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [disponible, setDisponible] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const formularioRef = useRef(null)

  const ocupado = cargando || guardando
  const formularioAbierto = formulario !== null

  // Cargar grupos

  useEffect(() => {

    let vigente = true

    async function cargar() {

      setCargando(true)
      setDisponible(false)
      setError('')

      try {

        const datos = await obtenerGruposAdmin(token)

        if (!Array.isArray(datos)) {
          throw new Error('La respuesta de grupos no es válida.')
        }

        if (vigente) {
          setGrupos(datos)
          setDisponible(true)
        }

      } catch (e) {

        if (vigente) {
          setGrupos([])
          setError(e.message)
        }

      } finally {

        if (vigente) {
          setCargando(false)
        }

      }
    }

    cargar()

    return () => {
      vigente = false
    }

  }, [token, recarga])

  useEffect(() => {

    if (formularioAbierto) {
      formularioRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      })
    }

  }, [formularioAbierto, editando])

  const activos = grupos.filter(g => g.activo)
  const inactivos = grupos.filter(g => !g.activo)

  // Buscador y filtros

  const visibles = grupos.filter(grupo => {

    const coincideBusqueda = [
      grupo.nombre,
      grupo.descripcion,
      grupo.horario,
      grupo.lugar,
      grupo.encargado
    ].some(valor =>
      String(valor ?? '')
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase())
    )

    const coincideArea =
      area === 'todos' || grupo.area === area

    const coincideEstado =
      estado === 'todos' ||
      (estado === 'activos' && grupo.activo) ||
      (estado === 'inactivos' && !grupo.activo)

    return (
      coincideBusqueda &&
      coincideArea &&
      coincideEstado
    )
  })

  // Abrir formulario

  function abrirFormulario(grupo = null) {

    setError('')
    setMensaje('')
    setEditando(grupo?.id ?? null)

    setFormulario(
      grupo
        ? {
            nombre: grupo.nombre || '',
            area: grupo.area,
            descripcion: grupo.descripcion || '',
            horario: grupo.horario || '',
            lugar: grupo.lugar || '',
            encargado: grupo.encargado || '',
            inscripcion: grupo.inscripcion || ''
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

  // Guardar grupo

  async function guardar(e) {

    e.preventDefault()

    if (ocupado || !formulario || !disponible) return

    setError('')
    setMensaje('')

    const datos = {
      nombre: formulario.nombre.trim(),
      area: formulario.area,
      descripcion: formulario.descripcion.trim(),
      horario: formulario.horario.trim() || null,
      lugar: formulario.lugar.trim() || null,
      encargado: formulario.encargado.trim() || null,
      inscripcion: formulario.inscripcion.trim() || null
    }

    if (
      datos.nombre.length < 3 ||
      datos.descripcion.length < 3
    ) {

      setError('Completa el nombre y la descripción del grupo.')
      return

    }

    setGuardando(true)

    try {

      if (editando === null) {

        await crearGrupo(token, datos)

        setMensaje('Grupo registrado correctamente.')

      } else {

        await actualizarGrupo(token, editando, datos)

        setMensaje('Grupo actualizado correctamente.')

      }

      setFormulario(null)
      setEditando(null)
      setRecarga(v => v + 1)

    } catch (e) {

      setError(e.message)

    } finally {

      setGuardando(false)

    }
  }

  // Activar o desactivar grupo

  async function cambiarEstado(grupo) {

    if (ocupado || formularioAbierto) return

    const nuevoEstado = !grupo.activo

    const confirmar = window.confirm(
      `¿Deseas ${nuevoEstado ? 'activar' : 'desactivar'} el grupo "${grupo.nombre}"?`
    )

    if (!confirmar) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {

      await cambiarEstadoGrupo(
        token,
        grupo.id,
        nuevoEstado
      )

      setMensaje(
        nuevoEstado
          ? 'Grupo activado correctamente.'
          : 'Grupo desactivado correctamente.'
      )

      setRecarga(v => v + 1)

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

          <h2>Gestión de comunidades</h2>

          <p>
            Administra los grupos de Bienestar y Pastoral.
          </p>

        </div>

        <button
          type="button"
          className="la-primario"
          disabled={
            ocupado ||
            !disponible ||
            formularioAbierto
          }
          onClick={() => abrirFormulario()}
        >
          <Plus size={18} />
          Nuevo grupo
        </button>

      </header>

      {/* Indicadores */}

      <div className="la-resumen">

        <div className="la-metrica">

          <span>Grupos registrados</span>

          <strong>{grupos.length}</strong>

        </div>

        <div className="la-metrica">

          <span>Grupos activos</span>

          <strong>{activos.length}</strong>

        </div>

        <div className="la-metrica">

          <span>Grupos inactivos</span>

          <strong>{inactivos.length}</strong>

        </div>

      </div>

      {/* Mensajes */}

      {error && (

        <div
          className="la-mensaje la-error"
          role="alert"
        >
          {error}
        </div>

      )}

      {mensaje && (

        <div
          className="la-mensaje la-exito"
          role="status"
        >
          {mensaje}
        </div>

      )}

      {/* Formulario */}

      {formulario && (

        <div
          className="la-panel"
          ref={formularioRef}
        >

          <h3>
            {editando === null
              ? 'Registrar nuevo grupo'
              : 'Editar grupo'}
          </h3>

          <form
            className="la-formulario"
            onSubmit={guardar}
          >

            <div className="la-campos">

              <label>

                Nombre del grupo *

                <input
                  name="nombre"
                  value={formulario.nombre}
                  onChange={cambiarCampo}
                  placeholder="Ej. Pastoral Juvenil"
                  minLength={3}
                  maxLength={250}
                  disabled={guardando}
                  required
                />

              </label>

              <label>

                Área *

                <select
                  name="area"
                  value={formulario.area}
                  onChange={cambiarCampo}
                  disabled={guardando}
                  required
                >

                  <option value="Pastoral">
                    Pastoral
                  </option>

                  <option value="Bienestar">
                    Bienestar
                  </option>

                </select>

              </label>

              <label>

                Horario

                <input
                  name="horario"
                  value={formulario.horario}
                  onChange={cambiarCampo}
                  placeholder="Día y hora de reunión"
                  maxLength={250}
                  disabled={guardando}
                />

              </label>

              <label>

                Lugar

                <input
                  name="lugar"
                  value={formulario.lugar}
                  onChange={cambiarCampo}
                  placeholder="Lugar de reunión"
                  maxLength={250}
                  disabled={guardando}
                />

              </label>

              <label>

                Encargado

                <input
                  name="encargado"
                  value={formulario.encargado}
                  onChange={cambiarCampo}
                  placeholder="Nombre del responsable"
                  maxLength={250}
                  disabled={guardando}
                />

              </label>

              <label>

                Enlace de inscripción

                <input
                  type="url"
                  name="inscripcion"
                  value={formulario.inscripcion}
                  onChange={cambiarCampo}
                  placeholder="https://..."
                  maxLength={2048}
                  disabled={guardando}
                />

              </label>

            </div>

            <label>

              Descripción del grupo *

              <textarea
                name="descripcion"
                value={formulario.descripcion}
                onChange={cambiarCampo}
                placeholder="Describe las actividades y el propósito del grupo..."
                minLength={3}
                maxLength={5000}
                disabled={guardando}
                required
              />

            </label>

            <p>* Campos obligatorios.</p>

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
                  : 'Guardar grupo'}
              </button>

            </div>

          </form>

        </div>

      )}

      {/* Filtro por área */}

      <div className="la-periodo">

        <label htmlFor="grupo-area">
          Filtrar por área
        </label>

        <select
          id="grupo-area"
          value={area}
          onChange={e => setArea(e.target.value)}
        >

          <option value="todos">
            Todas las áreas
          </option>

          <option value="Pastoral">
            Pastoral
          </option>

          <option value="Bienestar">
            Bienestar
          </option>

        </select>

      </div>

      {/* Listado */}

      <div className="la-panel">

        <div className="la-listado-titulo">

          <div>

            <h3>Grupos y comunidades</h3>

            <p>
              {visibles.length} de {grupos.length} grupos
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
            aria-label="Buscar grupo"
            placeholder="Buscar grupo o responsable..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar por estado"
            value={estado}
            onChange={e => setEstado(e.target.value)}
          >

            <option value="todos">
              Todos los estados
            </option>

            <option value="activos">
              Activos
            </option>

            <option value="inactivos">
              Inactivos
            </option>

          </select>

        </div>

        {cargando ? (

          <p className="la-vacio">
            Cargando grupos...
          </p>

        ) : !visibles.length ? (

          <p className="la-vacio">
            No se encontraron grupos.
          </p>

        ) : (

          <div className="la-listado">

            {visibles.map(grupo => (

              <article
                key={grupo.id}
                className="la-actividad"
              >

                <div className="la-fecha">

                  {grupo.area === 'Pastoral' ? (

                    <Church size={25} />

                  ) : grupo.area === 'Bienestar' ? (

                    <HeartHandshake size={25} />

                  ) : (

                    <Users size={25} />

                  )}

                </div>

                <div className="la-informacion">

                  <span className="la-categoria">

                    {grupo.area}

                  </span>

                  <h3>{grupo.nombre}</h3>

                  <p>{grupo.descripcion}</p>

                  <div className="la-detalles">

                    {grupo.horario && (

                      <span>

                        <Clock size={13} />{' '}

                        {grupo.horario}

                      </span>

                    )}

                    {grupo.lugar && (

                      <span>

                        <MapPin size={13} />{' '}

                        {grupo.lugar}

                      </span>

                    )}

                    {grupo.encargado && (

                      <span>

                        <UserRound size={13} />{' '}

                        {grupo.encargado}

                      </span>

                    )}

                    {grupo.inscripcion && (

                      <span>
                        Enlace de inscripción disponible
                      </span>

                    )}

                  </div>

                </div>

                <div className="la-opciones">

                  <span
                    className={`la-estado ${
                      grupo.activo
                        ? 'confirmada'
                        : 'realizada'
                    }`}
                  >
                    {grupo.activo ? 'Activo' : 'Inactivo'}
                  </span>

                  <button
                    type="button"
                    className="la-secundario"
                    disabled={ocupado || formularioAbierto}
                    onClick={() => abrirFormulario(grupo)}
                  >

                    <Pencil size={15} />

                    Editar

                  </button>

                  <button
                    type="button"
                    className={
                      grupo.activo
                        ? 'la-cancelar'
                        : 'la-secundario'
                    }
                    disabled={ocupado || formularioAbierto}
                    onClick={() => cambiarEstado(grupo)}
                  >

                    <Power size={15} />

                    {grupo.activo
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

export default GruposAdmin