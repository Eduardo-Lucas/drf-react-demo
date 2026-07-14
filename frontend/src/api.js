// Thin wrapper around fetch() that talks to the Django/DRF backend.
// This is the piece that would look almost identical if you rewrote
// the UI in Vue or Angular — only the framework-side state management
// changes, not this contract.

const API_BASE = "http://127.0.0.1:8000/api";

function getTokens() {
  return {
    access: localStorage.getItem("access"),
    refresh: localStorage.getItem("refresh"),
  };
}

function setTokens({ access, refresh }) {
  if (access) localStorage.setItem("access", access);
  if (refresh) localStorage.setItem("refresh", refresh);
}

export function clearTokens() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
}

export function isAuthenticated() {
  return Boolean(getTokens().access);
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const { access } = getTokens();
    if (access) headers["Authorization"] = `Bearer ${access}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    // Access token expired - try to refresh once, then retry the request.
    const refreshed = await tryRefresh();
    if (refreshed) return request(path, { method, body, auth });
    clearTokens();
    throw new Error("Session expired, please log in again.");
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.detail || JSON.stringify(errBody) || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json();
}

async function tryRefresh() {
  const { refresh } = getTokens();
  if (!refresh) return false;

  const res = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) return false;

  const data = await res.json();
  setTokens({ access: data.access });
  return true;
}

export const api = {
  async register({ username, email, password }) {
    return request("/auth/register/", {
      method: "POST",
      body: { username, email, password },
      auth: false,
    });
  },

  async login({ username, password }) {
    const data = await request("/auth/login/", {
      method: "POST",
      body: { username, password },
      auth: false,
    });
    setTokens(data); // { access, refresh }
    return data;
  },

  logout() {
    clearTokens();
  },

  listProducts() {
    return request("/products/");
  },

  createProduct(product) {
    return request("/products/", { method: "POST", body: product });
  },

  deleteProduct(id) {
    return request(`/products/${id}/`, { method: "DELETE" });
  },
};
