// http client, every API request goes through here
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
const TOKEN_KEY = "desafio-mental-token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// error with the status code + whatever details the server sent
export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// set by AuthContext - what to do when the token expires (401)
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// set by ToastProvider - what to show when the server says "no permission" (403)
let onForbidden = () => {};
export function setForbiddenHandler(handler) {
  onForbidden = handler;
}

export async function request(method, path, body) {
  const token = tokenStorage.get();
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor. Verificá que el backend esté iniciado.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message ?? "Ocurrió un error inesperado";
    if (response.status === 401 && token) {
      onUnauthorized();
    }
    if (response.status === 403) {
      onForbidden(message);
    }
    throw new ApiError(response.status, message, data?.errors ?? []);
  }
  return data;
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body ?? {}),
  put: (path, body) => request("PUT", path, body),
  patch: (path, body) => request("PATCH", path, body),
  delete: (path) => request("DELETE", path),
};
