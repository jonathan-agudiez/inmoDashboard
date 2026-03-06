function obtenerToken() {
  try {
    return localStorage.getItem("token_inmo") || null;
  } catch {
    return null;
  }
}

function guardarToken(token) {
  try {
    if (!token) {
      localStorage.removeItem("token_inmo");
      return;
    }
    localStorage.setItem("token_inmo", token);
  } catch {
    // sin storage (modo privado, etc.)
  }
}

async function peticion(url, opciones = {}) {
  const metodo = (opciones.method || "GET").toUpperCase();
  const esFormData = opciones.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(esFormData ? {} : { "Content-Type": "application/json" }),
    ...(opciones.headers || {}),
  };

  const token = obtenerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`/backend${url}`, {
    ...opciones,
    method: metodo,
    headers,
    // Importante: sin cookies, sin CSRF. Todo por Bearer token.
  });

  let payload = null;
  try {
    payload = await respuesta.json();
  } catch {
    payload = null;
  }

  if (!respuesta.ok) {
    const mensaje = payload?.message || "Error en la petición";
    const error = new Error(mensaje);
    error.status = respuesta.status;
    error.data = payload;
    throw error;
  }

  return payload;
}

export const clienteHttp = {
  token: {
    obtener: obtenerToken,
    guardar: guardarToken,
  },
  get: (url) => peticion(url),
  post: (url, body) =>
    peticion(url, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  put: (url, body) =>
    peticion(url, {
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  delete: (url, body) =>
    peticion(url, {
      method: "DELETE",
      body: body ? JSON.stringify(body) : undefined,
    }),
};
