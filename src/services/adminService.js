const RAW_BASE = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

const getAuthHeaders = (includeJson = false) => {
  const token = localStorage.getItem("accessToken") 

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (includeJson) headers["Content-Type"] = "application/json";
  return headers;
};

const parseResponse = async (response) => {
  if (response.status === 204) return null;
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (typeof data === "object" && (data?.message || data?.title)) ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
};

export async function fetchAdminOverview() {
  const res = await fetch(`${API_BASE_URL}/Admin/overview`, {
    headers: getAuthHeaders(),
  });
  return parseResponse(res);
}

export async function fetchAdminUsers({ search = "", role = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  const query = params.toString() ? `?${params.toString()}` : "";

  const res = await fetch(`${API_BASE_URL}/Admin/users${query}`, {
    headers: getAuthHeaders(),
  });
  return parseResponse(res);
}

export async function createAdminUser(payload) {
  const res = await fetch(`${API_BASE_URL}/Admin/users`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function updateAdminUserRole(userId, role) {
  const res = await fetch(`${API_BASE_URL}/Admin/users/${userId}/role`, {
    method: "PATCH",
    headers: getAuthHeaders(true),
    body: JSON.stringify({ role }),
  });
  return parseResponse(res);
}

export async function deleteAdminUser(userId) {
  const res = await fetch(`${API_BASE_URL}/Admin/users/${userId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return parseResponse(res);
}