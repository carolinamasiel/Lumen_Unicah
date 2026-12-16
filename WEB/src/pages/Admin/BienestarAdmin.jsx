import { useEffect, useRef, useState } from 'react'

import {
  HeartHandshake,
  ContactRound,
  ClipboardList,
  Plus,
  Pencil,
  Power,
  RefreshCw
} from 'lucide-react'

import {
  obtenerBienestarAdmin,
  actualizarInformacionBienestar,
  crearServicioBienestar,
  actualizarServicioBienestar,
  cambiarEstadoServicioBienestar
} from '../../api/bienestarAdmin.api'

import './ActividadesAdmin.css'

const servicioVacio = {
  nombre: '',
  categoria: '',
  descripcion: '',
  requisitos: '',
  importante: ''
}

function BienestarAdmin({ token }) {

  const [datos, setDatos] = useState(null)
  const [seccion, setSeccion] = useState('informacion')

  const [formularioInfo, setFormularioInfo] = useState(null)
  const [formularioServicio, setFormularioServicio] = useState(null)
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

  // Cargar información

  useEffect(() => {

    let vigente = true

    async function cargar() {

      setCargando(true)
      setError('')

      try {

        const resultado = await obtenerBienestarAdmin(token)

        if (
          !resultado?.contacto ||
          !Array.isArray(resultado.servicios) ||
          !Array.isArray(resultado.procedimientoAtencion) ||
          !resultado.derivaciones
        ) {
          throw new Error('Respuesta de Bienestar no válida.')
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
      servicio.categoria,
      servicio.descripcion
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

    const detalle = e.errores?.[0]?.mensaje

    setError(detalle || e.message)

  }

  function cambiarSeccion(destino) {

    if (formularioAbierto || guardando) return

    setSeccion(destino)
    setMensaje('')
    setError('')

  }

  // Editar información institucional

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

      },

      pasosTexto:
        datos.procedimientoAtencion.join('\n'),

      derivaciones: {

        pastoral: datos.derivaciones.pastoral || '',
        academica: datos.derivaciones.academica || '',
        externa: datos.derivaciones.externa || ''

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

  function cambiarDerivacion(e) {

    const { name, value } = e.target

    setFormularioInfo(anterior => ({

      ...anterior,

      derivaciones: {

        ...anterior.derivaciones,
        [name]: value

      }

    }))
  }

  async function guardarInformacion(e) {

    e.preventDefault()

    if (ocupado || !formularioInfo || !datos) return

    setGuardando(true)
    setError('')
    setMensaje('')

    const informacion = {

      nombre: formularioInfo.nombre.trim(),

      descripcion: formularioInfo.descripcion.trim(),

      contacto: {

        ...formularioInfo.contacto,

        telefono:
          formularioInfo.contacto.telefono.trim() || null,

        correo:
          formularioInfo.contacto.correo.trim() || null

      },

      procedimientoAtencion:

        seccion === 'atencion'
          ? formularioInfo.pasosTexto
              .split('\n')
              .map(paso => paso.trim())
              .filter(Boolean)
          : datos.procedimientoAtencion,

      derivaciones: formularioInfo.derivaciones

    }

    try {

      await actualizarInformacionBienestar(
        token,
        informacion
      )

      setFormularioInfo(null)

      setMensaje('Información actualizada correctamente.')

      setRecarga(v => v + 1)

    } catch (e) {

      mostrarError(e)

    } finally {

      setGuardando(false)

    }
  }

  // Formulario de servicios

  function abrirServicio(servicio = null) {

    setError('')
    setMensaje('')
    setEditando(servicio?.id ?? null)

    setFormularioServicio(

      servicio
        ? {

            nombre: servicio.nombre || '',
            categoria: servicio.categoria || '',
            descripcion: servicio.descripcion || '',
            requisitos: servicio.requisitos || '',
            importante: servicio.importante || ''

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

        await crearServicioBienestar(
          token,
          formularioServicio
        )

        setMensaje('Servicio registrado correctamente.')

      } else {

        await actualizarServicioBienestar(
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

      await cambiarEstadoServicioBienestar(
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

      <header className="la-encabezado">

        <div>

          <h2>Bienestar Universitario</h2>

          <p>
            Administra la información y los servicios de atención estudiantil.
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

      {/* Indicadores */}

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

      {/* Navegación interna */}

      <div
        className="la-periodo"
        role="group"
        aria-label="Secciones de Bienestar"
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
          <HeartHandshake size={17} />
          Servicios
        </button>

        <button
          type="button"
          className={
            seccion === 'atencion'
              ? 'la-primario'
              : 'la-secundario'
          }
          aria-pressed={seccion === 'atencion'}
          disabled={formularioAbierto || guardando}
          onClick={() => cambiarSeccion('atencion')}
        >
          <ClipboardList size={17} />
          Atención estudiantil
        </button>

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

      {cargando ? (

        <div className="la-panel">
          <p className="la-vacio">Cargando información...</p>
        </div>

      ) : !datos ? (

        <div className="la-panel">
          <p className="la-vacio">
            No fue posible cargar Bienestar. Presiona Actualizar.
          </p>
        </div>

      ) : (

        <>

          {/* INFORMACIÓN Y CONTACTO */}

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
                      required
                    />

                  </label>

                  <h3>Contacto institucional</h3>

                  <div className="la-campos">

                    {[
                      ['nombre', 'Encargado'],
                      ['cargo', 'Cargo'],
                      ['correo', 'Correo electrónico'],
                      ['telefono', 'Teléfono'],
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
                          value={formularioInfo.contacto[campo]}
                          onChange={cambiarContacto}
                          maxLength={
                            campo === 'telefono'
                              ? 40
                              : campo === 'correo'
                                ? 254
                                : 250
                          }
                          required={
                            !['correo', 'telefono'].includes(campo)
                          }
                        />

                      </label>

                    ))}

                  </div>

                  <label>

                    Autorización de publicación del teléfono

                    <select
                      name="telefonoPublicoAutorizado"
                      value={String(
                        formularioInfo.contacto.telefonoPublicoAutorizado
                      )}
                      onChange={cambiarContacto}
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

                    <h3>Contacto institucional</h3>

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

          {/* SERVICIOS */}

          {seccion === 'servicios' && (

            <>

              <header className="la-encabezado">

                <h3>Servicios de Bienestar</h3>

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

                      <label>

                        Nombre del servicio *

                        <input
                          name="nombre"
                          value={formularioServicio.nombre}
                          onChange={cambiarCampoServicio}
                          maxLength={250}
                          required
                        />

                      </label>

                      <label>

                        Categoría *

                        <input
                          name="categoria"
                          value={formularioServicio.categoria}
                          onChange={cambiarCampoServicio}
                          maxLength={250}
                          required
                        />

                      </label>

                    </div>

                    {[
                      ['descripcion', 'Descripción *'],
                      ['requisitos', 'Requisitos'],
                      ['importante', 'Información importante']
                    ].map(([campo, titulo]) => (

                      <label key={campo}>

                        {titulo}

                        <textarea
                          name={campo}
                          value={formularioServicio[campo]}
                          onChange={cambiarCampoServicio}
                          maxLength={5000}
                          required={campo === 'descripcion'}
                        />

                      </label>

                    ))}

                    {botonesFormulario()}

                  </form>

                </div>

              )}

              <div className="la-panel">

                <div className="la-listado-titulo">

                  <h3>
                    Servicios registrados
                  </h3>

                  <span>
                    {visibles.length} de {servicios.length}
                  </span>

                </div>

                <div className="la-filtros">

                  <input
                    type="search"
                    aria-label="Buscar servicios"
                    placeholder="Buscar servicio o categoría..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                  />

                  <select
                    aria-label="Filtrar servicios por estado"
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

                          <HeartHandshake size={25} />

                        </div>

                        <div className="la-informacion">

                          <span className="la-categoria">
                            {servicio.categoria}
                          </span>

                          <h3>{servicio.nombre}</h3>

                          <p>{servicio.descripcion}</p>

                          {servicio.requisitos && (

                            <p>

                              <strong>Requisitos: </strong>

                              {servicio.requisitos}

                            </p>

                          )}

                          {servicio.importante && (

                            <p>

                              <strong>Importante: </strong>

                              {servicio.importante}

                            </p>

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

          {/* ATENCIÓN ESTUDIANTIL */}

          {seccion === 'atencion' && (

            <div
              className="la-panel"
              ref={formularioRef}
            >

              <div className="la-listado-titulo">

                <h3>Procedimiento de atención</h3>

                {!formularioInfo && (

                  <button
                    type="button"
                    className="la-primario"
                    disabled={ocupado}
                    onClick={abrirInformacion}
                  >

                    <Pencil size={16} />

                    Editar atención

                  </button>

                )}

              </div>

              {formularioInfo ? (

                <form
                  className="la-formulario"
                  onSubmit={guardarInformacion}
                >

                  <label>

                    Pasos de atención (un paso por línea)

                    <textarea
                      name="pasosTexto"
                      value={formularioInfo.pasosTexto}
                      onChange={cambiarInformacion}
                      rows={8}
                    />

                  </label>

                  <h3>Derivaciones</h3>

                  {[
                    ['pastoral', 'Derivación a Pastoral'],
                    ['academica', 'Derivación académica'],
                    ['externa', 'Derivación externa']
                  ].map(([campo, titulo]) => (

                    <label key={campo}>

                      {titulo}

                      <textarea
                        name={campo}
                        value={formularioInfo.derivaciones[campo]}
                        onChange={cambiarDerivacion}
                        maxLength={5000}
                      />

                    </label>

                  ))}

                  {botonesFormulario()}

                </form>

              ) : (

                <>

                  <div className="la-listado">

                    {datos.procedimientoAtencion.map((paso, i) => (

                      <div
                        className="la-actividad"
                        key={i}
                      >

                        <div className="la-fecha">

                          Paso {i + 1}

                        </div>

                        <div className="la-informacion">

                          <p>{paso}</p>

                        </div>

                      </div>

                    ))}

                  </div>

                  <div className="la-formulario">

                    <h3>Derivaciones</h3>

                    <div className="la-campos">

                      {[
                        ['Pastoral', datos.derivaciones.pastoral],
                        ['Académica', datos.derivaciones.academica],
                        ['Externa', datos.derivaciones.externa]
                      ].map(([titulo, valor]) => (

                        <div key={titulo}>

                          <strong>{titulo}</strong>

                          <p>{valor || 'Sin información registrada.'}</p>

                        </div>

                      ))}

                    </div>

                  </div>

                </>

              )}

            </div>

          )}

        </>

      )}

    </section>

  )
}

export default BienestarAdmin