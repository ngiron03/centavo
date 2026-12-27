import { getStoredSession } from './AuthService.js';

function getAuthHeaders() {
  const session = getStoredSession();
  const headers = { 'Content-Type': 'application/json' };
  if (session?.token) {
    headers.Authorization = `Bearer ${session.token}`;
  }
  return headers;
}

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

/**
 * Capa de servicio para transacciones conectada a transactions-service.
 */
export async function fetchTransactions() {
  const response = await fetch('/transactions', {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      'No se pudieron cargar las transacciones.'
    );
    throw new Error(message);
  }

  const data = await response.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function createTransaction({ amount, category, date }) {
  const response = await fetch('/transactions', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      amount: Number(amount),
      category: String(category).trim(),
      date: String(date).trim(),
    }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      'No se pudo registrar el gasto.'
    );
    throw new Error(message);
  }

  return response.json();
}
