const BASE_URL = '/api/admin/becas'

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

export async function obtenerBecasAdmin(token) {

  const resultado = await realizarSolicitud(token)

  return resultado.becas
}

export async function obtenerBecaPorId(token, id) {

  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`
  )

  return resultado.beca
}

export async function crearBeca(token, datos) {

  const resultado = await realizarSolicitud(
    token,
    '',
    'POST',
    datos
  )

  return resultado.beca
}

export async function actualizarBeca(token, id, datos) {

  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}`,
    'PUT',
    datos
  )

  return resultado.beca
}

export async function cambiarEstadoBeca(token, id, activo) {

  const resultado = await realizarSolicitud(
    token,
    `/${encodeURIComponent(id)}/estado`,
    'PATCH',
    { activo }
  )

  return resultado.beca
}