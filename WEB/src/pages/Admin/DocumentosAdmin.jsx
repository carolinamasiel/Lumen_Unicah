import { useEffect, useRef, useState } from 'react'

import {
  FileText,
  Upload,
  Pencil,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  Save,
  Search,
  Files
} from 'lucide-react'

import {
  obtenerDocumentosAdmin,
  crearDocumentoAdmin,
  actualizarDocumentoAdmin,
  reemplazarDocumentoAdmin,
  cambiarEstadoDocumentoAdmin
} from '../../api/documentosAdmin.api'

import './ActividadesAdmin.css'

function formatoTamano(bytes) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return `${(bytes / 1024).toFixed(1)} KB`
}

function DocumentosAdmin({ token }) {
  const [documentos, setDocumentos] = useState([])
  const [formulario, setFormulario] = useState(null)
  const [archivo, setArchivo] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [recarga, setRecarga] = useState(0)

  const formularioRef = useRef(null)

  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)

      try {
        const resultado = await obtenerDocumentosAdmin(token)

        if (vigente) setDocumentos(resultado)
      } catch (e) {
        if (vigente) setError(e.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()

    return () => {
      vigente = false
    }
  }, [token, recarga])

  const modo = formulario?.modo

  useEffect(() => {
    if (modo) {
      formularioRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }
  }, [modo, formulario?.id])

  function nuevo() {
    setError('')
    setMensaje('')
    setArchivo(null)

    setFormulario({
      modo: 'nuevo',
      nombre: '',
      descripcion: ''
    })
  }

  function editar(documento) {
    setError('')
    setMensaje('')
    setArchivo(null)

    setFormulario({
      modo: 'editar',
      id: documento.id_documento,
      nombre: documento.nombre,
      descripcion: documento.descripcion || ''
    })
  }

  function reemplazar(documento) {
    setError('')
    setMensaje('')
    setArchivo(null)

    setFormulario({
      modo: 'reemplazar',
      id: documento.id_documento,
      nombre: documento.nombre,
      activo: documento.activo
    })
  }

  function cerrarFormulario() {
    setFormulario(null)
    setArchivo(null)
  }

  function seleccionarArchivo(e) {
    const seleccionado = e.target.files?.[0]

    setError('')
    setArchivo(null)

    if (!seleccionado) return

    if (!/\.(pdf|docx)$/i.test(seleccionado.name)) {
      setError('Solo se permiten archivos PDF y DOCX.')
      e.target.value = ''
      return
    }

    if (
      seleccionado.size === 0 ||
      seleccionado.size > 10 * 1024 * 1024
    ) {
      setError('Selecciona un archivo válido de hasta 10 MB.')
      e.target.value = ''
      return
    }

    setArchivo(seleccionado)
  }

  async function guardar(e) {
    e.preventDefault()

    if (!formulario || guardando) return

    if (formulario.modo !== 'editar' && !archivo) {
      setError('Debes seleccionar un documento.')
      return
    }

    if (
      formulario.modo === 'reemplazar' &&
      formulario.activo &&
      !window.confirm('El archivo público será reemplazado. ¿Continuar?')
    ) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      if (formulario.modo === 'nuevo') {
        await crearDocumentoAdmin(token, {
          nombre: formulario.nombre.trim(),
          descripcion: formulario.descripcion.trim()
        }, archivo)

      } else if (formulario.modo === 'editar') {
        await actualizarDocumentoAdmin(token, formulario.id, {
          nombre: formulario.nombre.trim(),
          descripcion: formulario.descripcion.trim()
        })

      } else {
        await reemplazarDocumentoAdmin(
          token,
          formulario.id,
          archivo
        )
      }

      cerrarFormulario()
      setMensaje('Documento guardado correctamente.')
      setRecarga(v => v + 1)

    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(documento) {
    if (guardando) return

    const activo = !documento.activo

    if (!window.confirm(
      activo
        ? '¿Deseas publicar este documento?'
        : '¿Deseas ocultar este documento?'
    )) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      await cambiarEstadoDocumentoAdmin(
        token,
        documento.id_documento,
        activo
      )

      setMensaje(
        activo
          ? 'Documento publicado correctamente.'
          : 'Documento ocultado correctamente.'
      )

      setRecarga(v => v + 1)

    } catch (e) {
      setError(e.message)
    } finally {
      setGuardando(false)
    }
  }

  const publicados = documentos.filter(d => d.activo).length

  const filtrados = documentos.filter(d => {
    const texto = [
      d.nombre,
      d.descripcion,
      d.nombre_archivo
    ].join(' ').toLowerCase()

    const coincide = texto.includes(busqueda.toLowerCase())

    const coincideEstado =
      filtro === 'todos' ||
      (filtro === 'publicados' && d.activo) ||
      (filtro === 'ocultos' && !d.activo)

    return coincide && coincideEstado
  })

  return (
    <section className="lumen-actividades">

      <header className="la-encabezado">

        <div>
          <h2>Biblioteca institucional</h2>
          <p>Gestiona los documentos y formularios de LUMEN.</p>
        </div>

        <button
          type="button"
          className="la-primario"
          onClick={nuevo}
          disabled={guardando}
        >
          <Upload size={18} />
          Subir documento
        </button>
      </header>

      <div className="la-resumen">

        <div className="la-metrica">
          <Files size={24} />
          <span>Documentos</span>
          <strong>{documentos.length}</strong>
        </div>

        <div className="la-metrica">
          <Eye size={24} />
          <span>Publicados</span>
          <strong>{publicados}</strong>
        </div>

        <div className="la-metrica">
          <EyeOff size={24} />
          <span>Ocultos</span>
          <strong>{documentos.length - publicados}</strong>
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

      {formulario && (
        <div
          className="la-panel"
          ref={formularioRef}
          style={{ scrollMarginTop: '20px' }}
        >

          <h3>
            {formulario.modo === 'nuevo'
              ? 'Nuevo documento'
              : formulario.modo === 'editar'
                ? 'Editar información'
                : 'Reemplazar archivo'}
          </h3>

          <form
            className="la-formulario"
            onSubmit={guardar}
          >

            {formulario.modo !== 'reemplazar' && (
              <div style={{ display: 'grid', gap: '16px' }}>

                <label>
                  Nombre del documento

                  <input
                    value={formulario.nombre}
                    required
                    maxLength={200}
                    disabled={guardando}
                    onChange={e =>
                      setFormulario(f => ({
                        ...f,
                        nombre: e.target.value
                      }))
                    }
                  />
                </label>

                <label>
                  Descripción

                  <textarea
                    rows={3}
                    maxLength={500}
                    value={formulario.descripcion}
                    disabled={guardando}
                    onChange={e =>
                      setFormulario(f => ({
                        ...f,
                        descripcion: e.target.value
                      }))
                    }
                  />
                </label>

              </div>
            )}

            {formulario.modo !== 'editar' && (
              <div
                style={{
                  padding: '22px',
                  border: '2px dashed #E3E8EF',
                  borderRadius: '14px',
                  background: '#EDF2FF'
                }}
              >
                <Upload size={28} color="#092A80" />

                <label>
                  Seleccionar archivo PDF o Word

                  <input
                    key={`${formulario.modo}-${formulario.id || 'nuevo'}`}
                    type="file"
                    accept=".pdf,.docx"
                    onChange={seleccionarArchivo}
                    disabled={guardando}
                    required
                  />
                </label>

                <small>Tamaño máximo: 10 MB.</small>

                {archivo && (
                  <p style={{ overflowWrap: 'anywhere' }}>
                    {archivo.name} · {formatoTamano(archivo.size)}
                  </p>
                )}

              </div>
            )}

            {formulario.modo === 'nuevo' && (
              <p>El documento se guardará inicialmente como oculto.</p>
            )}

            <div className="la-acciones">

              <button
                type="button"
                className="la-secundario"
                onClick={cerrarFormulario}
                disabled={guardando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="la-primario"
                disabled={guardando}
              >
                <Save size={18} />
                {guardando ? 'Guardando...' : 'Guardar documento'}
              </button>

            </div>
          </form>
        </div>
      )}

      <div className="la-panel">

        <div className="la-listado-titulo">
          <h3>Documentos registrados</h3>
          <span>{filtrados.length} de {documentos.length}</span>
        </div>

        <div className="la-filtros">

          <input
            aria-label="Buscar documentos"
            placeholder="Buscar documento..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar documentos por estado"
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
          >
            <option value="todos">Todos los estados</option>
            <option value="publicados">Publicados</option>
            <option value="ocultos">Ocultos</option>
          </select>

        </div>

        {cargando ? (
          <p className="la-vacio">Cargando documentos...</p>
        ) : filtrados.length === 0 ? (
          <p className="la-vacio">No se encontraron documentos.</p>
        ) : (
          <div className="la-listado">

            {filtrados.map(documento => (
              <article
                className="la-actividad"
                key={documento.id_documento}
              >

                <div className="la-fecha">
                  <FileText size={30} />
                  <span>
                    {documento.nombre_archivo
                      .split('.')
                      .pop()
                      .toUpperCase()}
                  </span>
                </div>

                <div
                  className="la-informacion"
                  style={{ overflowWrap: 'anywhere', minWidth: 0 }}
                >
                  <span className="la-categoria">
                    {formatoTamano(documento.tamano)}
                  </span>

                  <h3>{documento.nombre}</h3>
                  <p>{documento.descripcion}</p>

                  <small>{documento.nombre_archivo}</small>
                </div>

                <div className="la-opciones">

                  <span className={
                    `la-estado ${documento.activo
                      ? 'confirmada'
                      : 'cancelada'}`
                  }>
                    {documento.activo ? 'Publicado' : 'Oculto'}
                  </span>

                  {documento.activo && (
                    <a
                      className="la-secundario"
                      href={`/api/documentos/${encodeURIComponent(documento.clave)}/descargar`}
                      download={documento.nombre_archivo}
                    >
                      <Download size={16} />
                      Descargar
                    </a>
                  )}

                  <button
                    type="button"
                    className="la-secundario"
                    onClick={() => editar(documento)}
                    disabled={guardando}
                  >
                    <Pencil size={16} />
                    Editar
                  </button>

                  <button
                    type="button"
                    className="la-secundario"
                    onClick={() => reemplazar(documento)}
                    disabled={guardando}
                  >
                    <RefreshCw size={16} />
                    Reemplazar
                  </button>

                  <button
                    type="button"
                    className={
                      documento.activo
                        ? 'la-cancelar'
                        : 'la-primario'
                    }
                    onClick={() => cambiarEstado(documento)}
                    disabled={guardando}
                  >
                    {documento.activo
                      ? <EyeOff size={16} />
                      : <Eye size={16} />}

                    {documento.activo ? 'Ocultar' : 'Publicar'}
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

export default DocumentosAdmin
