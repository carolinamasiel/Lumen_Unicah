import { useEffect, useRef, useState } from 'react'

import {
  Church,
  ContactRound,
  Plus,
  Pencil,
  Power,
  Clock,
  MapPin,
  RefreshCw
} from 'lucide-react'

import {
  obtenerPastoralAdmin,
  actualizarInformacionPastoral,
  crearServicioPastoral,
  actualizarServicioPastoral,
  cambiarEstadoServicioPastoral
} from '../../api/pastoralAdmin.api'

import './ActividadesAdmin.css'

const servicioVacio = {
  nombre: '',
  descripcion: '',
  horario: '',
  requisitos: '',
  ubicacion: '',
  inscripcion: ''
}

function PastoralAdmin({ token }) {

  const [datos, setDatos] = useState(null)

  const [seccion, setSeccion] = useState('informacion')

  const [formularioInfo, setFormularioInfo] = useState(null)

  const [formularioServicio, setFormularioServicio] =
    useState(null)

  const [editando, setEditando] = useState(null)

  const [busqueda, setBusqueda] = useState('')

  const [estado, setEstado] = useState('todos')

  const [cargando, setCargando] = useState(true)

  const [guardando, setGuardando] = useState(false)

  const [recarga, setRecarga] = useState(0)

  const [error, setError] = useState('')

  const [mensaje, setMensaje] = useState('')

  const formularioRef = useRef(null)

  const ocupado = cargando || guardando

  const formularioAbierto =
    formularioInfo !== null ||
    formularioServicio !== null

  // Cargar datos

  useEffect(() => {

    let vigente = true

    async function cargar() {

      setCargando(true)
      setError('')

      try {

        const resultado =
          await obtenerPastoralAdmin(token)

        if (
          !resultado?.contacto ||
          !Array.isArray(resultado.servicios)
        ) {

          throw new Error(
            'La respuesta de Pastoral no es válida.'
          )

        }

        if (vigente) {

          setDatos(resultado)

        }

      } catch (e) {

        if (vigente) {

          setDatos(null)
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

  const servicios = datos?.servicios || []

  const activos = servicios.filter(s => s.activo)

  const inactivos = servicios.filter(s => !s.activo)

  const visibles = servicios.filter(servicio => {

    const coincideBusqueda = [
      servicio.nombre,
      servicio.descripcion,
      servicio.horario,
      servicio.ubicacion
    ].some(valor =>
      String(valor ?? '')
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase())
    )

    const coincideEstado =

      estado === 'todos' ||

      (estado === 'activos' && servicio.activo) ||

      (estado === 'inactivos' && !servicio.activo)

    return coincideBusqueda && coincideEstado

  })

  function mostrarError(e) {

    setError(

      e.errores?.[0]?.mensaje ||

      e.message ||

      'No fue posible completar la operación.'

    )
  }

  function cambiarSeccion(destino) {

    if (formularioAbierto || guardando) return

    setSeccion(destino)
    setError('')
    setMensaje('')

  }

  // Formulario de información general

  function abrirInformacion() {

    if (!datos) return

    setError('')
    setMensaje('')

    setFormularioInfo({

      nombre: datos.nombre || '',

      descripcion: datos.descripcion || '',

      contacto: {

        nombre: datos.contacto.nombre || '',

        cargo: datos.contacto.cargo || '',

        correo: datos.contacto.correo || '',

        telefono: datos.contacto.telefono || '',

        horario: datos.contacto.horario || '',

        ubicacion: datos.contacto.ubicacion || '',

        telefonoPublicoAutorizado:
          Boolean(datos.contacto.telefonoPublicoAutorizado)

      }

    })

  }

  function cambiarInformacion(e) {

    const { name, value } = e.target

    setFormularioInfo(anterior => ({

      ...anterior,

      [name]: value

    }))

  }

  function cambiarContacto(e) {

    const { name, value } = e.target

    setFormularioInfo(anterior => ({

      ...anterior,

      contacto: {

        ...anterior.contacto,

        [name]: name === 'telefonoPublicoAutorizado'
          ? value === 'true'
          : value

      }

    }))

  }

  async function guardarInformacion(e) {

    e.preventDefault()

    if (ocupado || !formularioInfo) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {

      await actualizarInformacionPastoral(
        token,
        formularioInfo
      )

      setFormularioInfo(null)

      setMensaje(
        'Información de Pastoral actualizada correctamente.'
      )

      setRecarga(v => v + 1)

    } catch (e) {

      mostrarError(e)

    } finally {

      setGuardando(false)

    }

  }

  // Crear o editar servicios

  function abrirServicio(servicio = null) {

    setError('')
    setMensaje('')

    setEditando(servicio?.id ?? null)

    setFormularioServicio(

      servicio
        ? {

            nombre: servicio.nombre || '',

            descripcion: servicio.descripcion || '',

            horario: servicio.horario || '',

            requisitos: servicio.requisitos || '',

            ubicacion: servicio.ubicacion || '',

            inscripcion: servicio.inscripcion || ''

          }

        : { ...servicioVacio }

    )
  }

  function cambiarCampoServicio(e) {

    const { name, value } = e.target

    setFormularioServicio(anterior => ({

      ...anterior,

      [name]: value

    }))

  }

  function cerrarFormulario() {

    setFormularioInfo(null)
    setFormularioServicio(null)
    setEditando(null)
    setError('')

  }

  async function guardarServicio(e) {

    e.preventDefault()

    if (ocupado || !formularioServicio) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {

      if (editando === null) {

        await crearServicioPastoral(
          token,
          formularioServicio
        )

        setMensaje('Servicio registrado correctamente.')

      } else {

        await actualizarServicioPastoral(
          token,
          editando,
          formularioServicio
        )

        setMensaje('Servicio actualizado correctamente.')

      }

      setFormularioServicio(null)
      setEditando(null)
      setRecarga(v => v + 1)

    } catch (e) {

      mostrarError(e)

    } finally {

      setGuardando(false)

    }

  }

  // Activar o desactivar

  async function cambiarEstado(servicio) {

    if (ocupado || formularioAbierto) return

    const nuevoEstado = !servicio.activo

    const confirmar = window.confirm(

      `¿Deseas ${nuevoEstado ? 'activar' : 'desactivar'} el servicio "${servicio.nombre}"?`

    )

    if (!confirmar) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {

      await cambiarEstadoServicioPastoral(

        token,

        servicio.id,

        nuevoEstado

      )

      setMensaje(

        nuevoEstado

          ? 'Servicio activado correctamente.'

          : 'Servicio desactivado correctamente.'

      )

      setRecarga(v => v + 1)

    } catch (e) {

      mostrarError(e)

    } finally {

      setGuardando(false)

    }

  }

  function botonesFormulario() {

    return (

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

          {guardando ? 'Guardando...' : 'Guardar cambios'}

        </button>

      </div>

    )
  }

  return (

    <section className="lumen-actividades">

      {/* ENCABEZADO */}

      <header className="la-encabezado">

        <div>

          <h2>Pastoral Universitaria</h2>

          <p>

            Administra la información institucional
            y los servicios pastorales.

          </p>

        </div>

        <button
          type="button"
          className="la-secundario"
          disabled={ocupado || formularioAbierto}
          onClick={() => setRecarga(v => v + 1)}
        >

          <RefreshCw size={17} />

          Actualizar

        </button>

      </header>

      {/* INDICADORES */}

      <div className="la-resumen">

        <div className="la-metrica">

          <span>Servicios registrados</span>

          <strong>{servicios.length}</strong>

        </div>

        <div className="la-metrica">

          <span>Servicios activos</span>

          <strong>{activos.length}</strong>

        </div>

        <div className="la-metrica">

          <span>Servicios inactivos</span>

          <strong>{inactivos.length}</strong>

        </div>

      </div>

      {/* PESTAÑAS */}

      <div
        className="la-periodo"
        role="group"
        aria-label="Secciones de Pastoral"
      >

        <button
          type="button"
          className={
            seccion === 'informacion'
              ? 'la-primario'
              : 'la-secundario'
          }
          aria-pressed={seccion === 'informacion'}
          disabled={formularioAbierto || guardando}
          onClick={() => cambiarSeccion('informacion')}
        >

          <ContactRound size={17} />

          Información y contacto

        </button>

        <button
          type="button"
          className={
            seccion === 'servicios'
              ? 'la-primario'
              : 'la-secundario'
          }
          aria-pressed={seccion === 'servicios'}
          disabled={formularioAbierto || guardando}
          onClick={() => cambiarSeccion('servicios')}
        >

          <Church size={17} />

          Servicios pastorales

        </button>

      </div>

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

      {cargando ? (

        <div className="la-panel">

          <p className="la-vacio">
            Cargando información de Pastoral...
          </p>

        </div>

      ) : !datos ? (

        <div className="la-panel">

          <p className="la-vacio">
            No fue posible consultar la información.
            Presiona Actualizar.
          </p>

        </div>

      ) : (

        <>

          {/* INFORMACIÓN GENERAL */}

          {seccion === 'informacion' && (

            <div
              className="la-panel"
              ref={formularioRef}
            >

              <div className="la-listado-titulo">

                <h3>Información institucional</h3>

                {!formularioInfo && (

                  <button
                    type="button"
                    className="la-primario"
                    disabled={ocupado}
                    onClick={abrirInformacion}
                  >

                    <Pencil size={16} />

                    Editar información

                  </button>

                )}

              </div>

              {formularioInfo ? (

                <form
                  className="la-formulario"
                  onSubmit={guardarInformacion}
                >

                  <label>

                    Nombre del área

                    <input
                      name="nombre"
                      value={formularioInfo.nombre}
                      onChange={cambiarInformacion}
                      maxLength={250}
                      disabled={guardando}
                      required
                    />

                  </label>

                  <label>

                    Descripción

                    <textarea
                      name="descripcion"
                      value={formularioInfo.descripcion}
                      onChange={cambiarInformacion}
                      maxLength={5000}
                      disabled={guardando}
                      required
                    />

                  </label>

                  <h3>Contacto institucional</h3>

                  <div className="la-campos">

                    {[
                      ['nombre', 'Encargado'],
                      ['cargo', 'Cargo'],
                      ['correo', 'Correo electrónico'],
                      ['telefono', 'Teléfono / WhatsApp'],
                      ['horario', 'Horario de atención'],
                      ['ubicacion', 'Ubicación']
                    ].map(([campo, titulo]) => (

                      <label key={campo}>

                        {titulo}

                        <input
                          name={campo}
                          type={
                            campo === 'correo'
                              ? 'email'
                              : campo === 'telefono'
                                ? 'tel'
                                : 'text'
                          }
                          value={
                            formularioInfo.contacto[campo]
                          }
                          onChange={cambiarContacto}
                          maxLength={
                            campo === 'telefono'
                              ? 40
                              : campo === 'correo'
                                ? 254
                                : 250
                          }
                          disabled={guardando}
                          required={
                            !['telefono', 'correo'].includes(campo)
                          }
                        />

                      </label>

                    ))}

                  </div>

                  <label>

                    Autorización del teléfono

                    <select
                      name="telefonoPublicoAutorizado"
                      value={String(
                        formularioInfo.contacto
                          .telefonoPublicoAutorizado
                      )}
                      onChange={cambiarContacto}
                      disabled={guardando}
                    >

                      <option value="false">

                        No publicar — Solo administración

                      </option>

                      <option value="true">

                        Publicar teléfono autorizado

                      </option>

                    </select>

                  </label>

                  {botonesFormulario()}

                </form>

              ) : (

                <>

                  <h3>{datos.nombre}</h3>

                  <p>{datos.descripcion}</p>

                  <div className="la-formulario">

                    <h3>Información de contacto</h3>

                    <div className="la-campos">

                      {[
                        ['Encargado', datos.contacto.nombre],
                        ['Cargo', datos.contacto.cargo],
                        ['Correo', datos.contacto.correo],
                        ['Teléfono', datos.contacto.telefono],
                        ['Horario', datos.contacto.horario],
                        ['Ubicación', datos.contacto.ubicacion]
                      ].map(([titulo, valor]) => (

                        <div key={titulo}>

                          <p>{titulo}</p>

                          <strong>

                            {valor || 'No registrado'}

                          </strong>

                        </div>

                      ))}

                    </div>

                    <div>

                      <span
                        className={`la-estado ${
                          datos.contacto.telefonoPublicoAutorizado
                            ? 'confirmada'
                            : 'realizada'
                        }`}
                      >

                        {datos.contacto.telefonoPublicoAutorizado
                          ? 'Teléfono público autorizado'
                          : 'Teléfono privado'}

                      </span>

                    </div>

                  </div>

                </>

              )}

            </div>

          )}

          {/* SERVICIOS PASTORALES */}

          {seccion === 'servicios' && (

            <>

              <header className="la-encabezado">

                <h3>Servicios pastorales</h3>

                <button
                  type="button"
                  className="la-primario"
                  disabled={ocupado || formularioAbierto}
                  onClick={() => abrirServicio()}
                >

                  <Plus size={18} />

                  Nuevo servicio

                </button>

              </header>

              {formularioServicio && (

                <div
                  className="la-panel"
                  ref={formularioRef}
                >

                  <h3>

                    {editando === null
                      ? 'Registrar servicio'
                      : 'Editar servicio'}

                  </h3>

                  <form
                    className="la-formulario"
                    onSubmit={guardarServicio}
                  >

                    <div className="la-campos">

                      {[
                        ['nombre', 'Nombre del servicio *'],
                        ['horario', 'Horario'],
                        ['ubicacion', 'Ubicación'],
                        ['inscripcion', 'Enlace de inscripción']
                      ].map(([campo, titulo]) => (

                        <label key={campo}>

                          {titulo}

                          <input
                            name={campo}
                            type={
                              campo === 'inscripcion'
                                ? 'url'
                                : 'text'
                            }
                            value={formularioServicio[campo]}
                            onChange={cambiarCampoServicio}
                            maxLength={
                              campo === 'inscripcion'
                                ? 2048
                                : 250
                            }
                            disabled={guardando}
                            required={campo === 'nombre'}
                          />

                        </label>

                      ))}

                    </div>

                    <label>

                      Descripción *

                      <textarea
                        name="descripcion"
                        value={formularioServicio.descripcion}
                        onChange={cambiarCampoServicio}
                        maxLength={5000}
                        disabled={guardando}
                        required
                      />

                    </label>

                    <label>

                      Requisitos

                      <textarea
                        name="requisitos"
                        value={formularioServicio.requisitos}
                        onChange={cambiarCampoServicio}
                        maxLength={5000}
                        disabled={guardando}
                      />

                    </label>

                    <p>* Campos obligatorios.</p>

                    {botonesFormulario()}

                  </form>

                </div>

              )}

              <div className="la-panel">

                <div className="la-listado-titulo">

                  <h3>Servicios registrados</h3>

                  <span>

                    {visibles.length} de {servicios.length}

                  </span>

                </div>

                <div className="la-filtros">

                  <input
                    type="search"
                    aria-label="Buscar servicio pastoral"
                    placeholder="Buscar servicio, horario o lugar..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                  />

                  <select
                    aria-label="Filtrar por estado"
                    value={estado}
                    onChange={e => setEstado(e.target.value)}
                  >

                    <option value="todos">Todos los estados</option>

                    <option value="activos">Activos</option>

                    <option value="inactivos">Inactivos</option>

                  </select>

                </div>

                {!visibles.length ? (

                  <p className="la-vacio">

                    No se encontraron servicios.

                  </p>

                ) : (

                  <div className="la-listado">

                    {visibles.map(servicio => (

                      <article
                        className="la-actividad"
                        key={servicio.id}
                      >

                        <div className="la-fecha">

                          <Church size={25} />

                        </div>

                        <div className="la-informacion">

                          <span className="la-categoria">

                            Servicio pastoral

                          </span>

                          <h3>{servicio.nombre}</h3>

                          <p>{servicio.descripcion}</p>

                          <div className="la-detalles">

                            {servicio.horario && (

                              <span>

                                <Clock size={13} />{' '}

                                {servicio.horario}

                              </span>

                            )}

                            {servicio.ubicacion && (

                              <span>

                                <MapPin size={13} />{' '}

                                {servicio.ubicacion}

                              </span>

                            )}

                          </div>

                          {servicio.requisitos && (

                            <p>

                              <strong>Requisitos: </strong>

                              {servicio.requisitos}

                            </p>

                          )}

                          {servicio.inscripcion && (

                            <p>Enlace de inscripción disponible.</p>

                          )}

                        </div>

                        <div className="la-opciones">

                          <span
                            className={`la-estado ${
                              servicio.activo
                                ? 'confirmada'
                                : 'realizada'
                            }`}
                          >

                            {servicio.activo ? 'Activo' : 'Inactivo'}

                          </span>

                          <button
                            type="button"
                            className="la-secundario"
                            disabled={ocupado || formularioAbierto}
                            onClick={() => abrirServicio(servicio)}
                          >

                            <Pencil size={15} />

                            Editar

                          </button>

                          <button
                            type="button"
                            className={
                              servicio.activo
                                ? 'la-cancelar'
                                : 'la-secundario'
                            }
                            disabled={ocupado || formularioAbierto}
                            onClick={() => cambiarEstado(servicio)}
                          >

                            <Power size={15} />

                            {servicio.activo
                              ? 'Desactivar'
                              : 'Activar'}

                          </button>

                        </div>

                      </article>

                    ))}

                  </div>

                )}

              </div>

            </>

          )}

        </>

      )}

    </section>

  )
}

export default PastoralAdmin