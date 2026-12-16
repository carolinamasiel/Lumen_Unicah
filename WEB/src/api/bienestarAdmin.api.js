const BASE_URL = '/api/admin/bienestar'

async function realizarSolicitud(
  token,
  ruta = '',
  metodo = 'GET',
  datos
) {

  if (!token) {
    throw new Error('Debes iniciar sesión.')
  }

  const opciones = {
    method: metodo,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`
    }
  }

  if (datos !== undefined) {

    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(datos)

  }

  const respuesta = await fetch(
    `${BASE_URL}${ruta}`,
    opciones
  )

  const resultado = await respuesta.json()
    .catch(() => null)

  if (!respuesta.ok || resultado?.estado !== 'ok') {

    const error = new Error(
      resultado?.mensaje ||
      'No fue posible completar la operación.'
    )

    error.status = respuesta.status
    error.errores = resultado?.errores || []

    throw error
  }

  return resultado
}

export async function obtenerBienestarAdmin(token) {

  const resultado = await realizarSolicitud(token)

  return resultado.bienestar
}

export function actualizarInformacionBienestar(token, datos) {

  return realizarSolicitud(
    token,
    '/informacion',
    'PUT',
    datos
  )
}

export async function obtenerServicioBienestarPorId(token, id) {

  const resultado = await realizarSolicitud(
    token,
    `/servicios/${encodeURIComponent(id)}`
  )

  return resultado.servicio
}

export async function crearServicioBienestar(token, datos) {

  const resultado = await realizarSolicitud(
    token,
    '/servicios',
    'POST',
    datos
  )

  return resultado.servicio
}

export async function actualizarServicioBienestar(token, id, datos) {

  const resultado = await realizarSolicitud(
    token,
    `/servicios/${encodeURIComponent(id)}`,
    'PUT',
    datos
  )

  return resultado.servicio
}

export async function cambiarEstadoServicioBienestar(
  token,
  id,
  activo
) {

  const resultado = await realizarSolicitud(
    token,
    `/servicios/${encodeURIComponent(id)}/estado`,
    'PATCH',
    { activo }
  )

  return resultado.servicio
}