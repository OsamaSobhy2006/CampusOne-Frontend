const API_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function apiRequest(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  const token = localStorage.getItem("accessToken");

  if (!token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;

    try {
      const data = JSON.parse(text);
      message =
        data.message ||
        data.title ||
        (data.errors ? Object.values(data.errors).flat().join(" ") : text);
    } catch {
      message = text;
    }

    if (response.status === 401 && !message) {
      message = "Session expired. Please login again.";
    }

    throw new Error(message || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

function buildQuery(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
  ).toString();

  return query ? `?${query}` : "";
}

// Events
export function getEvents(params) {
  return apiRequest(`/Events${buildQuery(params)}`);
}

export function getManagedEvents(params) {
  return apiRequest(`/Events/manage${buildQuery(params)}`);
}

export function getMyEvents() {
  return apiRequest("/Events/my");
}

export function getEventById(id) {
  return apiRequest(`/Events/${id}`);
}

export function createEvent(data) {
  return apiRequest("/Events", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateEvent(id, data) {
  return apiRequest(`/Events/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteEvent(id) {
  return apiRequest(`/Events/${id}`, {
    method: "DELETE",
  });
}

export function publishEvent(id) {
  return apiRequest(`/Events/${id}/publish`, {
    method: "POST",
  });
}

export function cancelEvent(id) {
  return apiRequest(`/Events/${id}/cancel`, {
    method: "POST",
  });
}

export function getEventAttendees(id) {
  return apiRequest(`/Events/${id}/attendees`);
}

// Registration
export function registerForEvent(id) {
  return apiRequest(`/Events/${id}/register`, {
    method: "POST",
  });
}

export function cancelEventRegistration(id) {
  return apiRequest(`/Events/${id}/register`, {
    method: "DELETE",
  });
}

// Roles
export function getUserRoles() {
  const token = localStorage.getItem("accessToken");
  if (!token) return [];

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    const raw =
      payload.role ??
      payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
      [];

    return Array.isArray(raw) ? raw : [raw];
  } catch {
    return [];
  }
}

export function canManageEvents() {
  return getUserRoles().some((role) => ["Admin", "Staff", "Prof"].includes(role));
}