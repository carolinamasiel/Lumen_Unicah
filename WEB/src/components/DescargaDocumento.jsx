import { useEffect, useState } from 'react'

function DescargaDocumento({
  clave = 'solicitud-beca-unicah',
  className,
  style,
  children
}) {
  const [documento, setDocumento] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let vigente = true
    let controlador

    async function consultar() {
      controlador?.abort()
      controlador = new AbortController()

      const signal = controlador.signal

      try {
        const respuesta = await fetch('/api/documentos', {
          cache: 'no-store',
          signal
        })

        if (!respuesta.ok) {
          throw new Error('Documento no disponible.')
        }

        const resultado = await respuesta.json()

        const publicado = resultado.documentos?.find(
          item => item.clave === clave && item.activo
        )

        if (vigente && !signal.aborted) {
          setDocumento(publicado || null)
        }
      } catch {
        if (vigente && !signal.aborted) {
          setDocumento(null)
        }
      } finally {
        if (vigente && !signal.aborted) {
          setCargando(false)
        }
      }
    }

    setCargando(true)
    consultar()

    window.addEventListener('focus', consultar)

    return () => {
      vigente = false
      controlador?.abort()
      window.removeEventListener('focus', consultar)
    }
  }, [clave])

  if (cargando) return null

  if (!documento) {
    return (
      <small>Documento no disponible en este momento.</small>
    )
  }

  return (
    <a
      href={`/api/documentos/${encodeURIComponent(documento.clave)}/descargar`}
      download={documento.nombre_archivo}
      className={className}
      style={style}
    >
      {children}
    </a>
  )
}

export default DescargaDocumento