const BASE_URL = '/api/actividades-semanales'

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
    throw error
  }

  return resultado
}

export async function obtenerActividadesSemanales(token, idPeriodo) {
  const ruta = idPeriodo != null
    ? `?id_periodo=${encodeURIComponent(idPeriodo)}`
    : ''

  const resultado = await realizarSolicitud(token, ruta)

  return resultado.actividades
}

export async function obtenerActividadSemanalPorId(token, id) {
  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`
  )

  return resultado.actividad
}

export async function crearActividadSemanal(token, datos) {
  const resultado = await realizarSolicitud(
    token,
    '',
    'POST',
    datos
  )

  return resultado.actividad
}

export async function actualizarActividadSemanal(token, id, datos) {
  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`,
    'PUT',
    datos
  )

  return resultado.actividad
}

export async function cambiarEstadoActividadSemanal(token, id, activo) {
  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}/estado`,
    'PATCH',
    { activo }
  )

  return resultado.actividad
}