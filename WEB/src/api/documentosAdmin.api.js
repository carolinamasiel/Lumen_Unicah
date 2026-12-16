const BASE_URL = '/api/admin/documentos'

async function realizarSolicitud(token, ruta = '', opciones = {}) {
  if (!token) {
    throw new Error('Debes iniciar sesión.')
  }

  const respuesta = await fetch(`${BASE_URL}${ruta}`, {
    ...opciones,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...opciones.headers
    }
  })

  const resultado = await respuesta.json().catch(() => null)

  if (!respuesta.ok || resultado?.estado !== 'ok') {
    const error = new Error(
      resultado?.mensaje ||
      'No fue posible completar la operación.'
    )

    error.status = respuesta.status

    throw error
  }

  return resultado
}

// Listar documentos
export async function obtenerDocumentosAdmin(token) {
  const resultado = await realizarSolicitud(token)

  return resultado.documentos
}

// Subir documento
export async function crearDocumentoAdmin(token, datos, archivo) {
  const consulta = new URLSearchParams({
    nombre: datos.nombre,
    descripcion: datos.descripcion || '',
    nombre_archivo: archivo.name
  })

  const resultado = await realizarSolicitud(
    token,
    `?${consulta}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream'
      },
      body: archivo
    }
  )

  return resultado.documento
}

// Actualizar información
export async function actualizarDocumentoAdmin(token, id, datos) {
  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    }
  )

  return resultado.documento
}

// Reemplazar archivo
export async function reemplazarDocumentoAdmin(token, id, archivo) {
  const consulta = new URLSearchParams({
    nombre_archivo: archivo.name
  })

  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}/archivo?${consulta}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/octet-stream'
      },
      body: archivo
    }
  )

  return resultado.documento
}

// Publicar u ocultar documento
export async function cambiarEstadoDocumentoAdmin(token, id, activo) {
  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}/estado`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ activo })
    }
  )

  return resultado.documento
}