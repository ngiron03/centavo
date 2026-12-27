const STORAGE_KEY = 'centavo.session';

async function parseErrorMessage(response, fallback) {
  try {
    const data = await response.json();
    if (data && typeof data.error === 'string') {
      return data.error;
    }
  } catch {
    // Respuesta sin JSON válido
  }
  return fallback;
}

function saveSession(data) {
  const session = {
    user: data.user,
    token: data.token,
    expiresAt: data.expiresAt,
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session;
}

/**
 * Capa de servicio para autenticación conectada a auth-service.
 * No almacena contraseñas ni registra credenciales o tokens en consola.
 */
export async function loginRequest({ email, password }) {
  if (!email?.trim() || !password) {
    throw new Error('Ingresa tu correo electrónico y contraseña.');
  }

  const response = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'Credenciales inválidas.');
    throw new Error(message);
  }

  const data = await response.json();
  return saveSession(data);
}

export async function registerRequest({ email, password }) {
  if (!email?.trim() || !password) {
    throw new Error('Ingresa tu correo electrónico y contraseña.');
  }

  const response = await fetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, 'No fue posible crear la cuenta.');
    throw new Error(message);
  }

  const data = await response.json();
  return saveSession(data);
}

export async function logoutRequest() {
  const session = getStoredSession();
  try {
    if (session?.token) {
      await fetch('/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });
    }
  } finally {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

export function getStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
