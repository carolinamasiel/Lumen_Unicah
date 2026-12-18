
async function procesarRespuesta(respuesta) {
  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok || datos?.estado !== 'ok') {
    const error = new Error(
      datos?.mensaje || 'No fue posible completar la solicitud.'
    )

    error.status = respuesta.status
    throw error
  }

  return datos
}

export async function iniciarSesion(correo, contrasena) {
  const respuesta = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    cache: 'no-store',
    body: JSON.stringify({
      correo,
      contrasena
    })
  })

  return procesarRespuesta(respuesta)
}

export async function obtenerSesion(token) {
  const respuesta = await fetch('/api/auth/me', {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  return procesarRespuesta(respuesta)
}

export async function actualizarPerfil(token, datos) {
  const respuesta = await fetch('/api/auth/me', {
    method: 'PUT',
    cache: 'no-store',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(datos)
  })

  return procesarRespuesta(respuesta)
}
