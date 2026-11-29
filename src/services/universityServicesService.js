
const API_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function apiRequest(endpoint, options = {}, requiresAuth = false) {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  const token = localStorage.getItem("accessToken");

  if (requiresAuth && !token) {
    throw new Error("Please login first.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(requiresAuth ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message;

    try {
      const data = await response.json();
      message = data.message || data.title || JSON.stringify(data);
    } catch {
      message = await response.text();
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

// Get all service categories
export function getServiceCategories() {
  return apiRequest("/Services/categories");
}

// Get services by category ID
export function getServicesByCategory(categoryId) {
  return apiRequest(`/Services/category/${categoryId}`);
}

// Get service details
export function getServiceById(serviceId) {
  return apiRequest(`/Services/${serviceId}`);
}

// Submit a university service request
export function createServiceRequest(requestData) {
  return apiRequest(
    "/ServiceRequests",
    {
      method: "POST",
      body: JSON.stringify(requestData),
    },
    true
  );
}

// Get logged-in student's requests
export function getMyServiceRequests() {
  return apiRequest("/ServiceRequests/my-requests", {}, true);
}

// Get all service requests (Admin only)
export function getAllServiceRequests() {
  return apiRequest("/ServiceRequests/all", {}, true);
}

// Update service request status (Admin only)
export function updateServiceRequestStatus(requestId, status, adminNotes) {
  return apiRequest(
    `/ServiceRequests/${requestId}/status`,
    {
      method: "PUT",
      body: JSON.stringify({
        status: Number(status),
        adminNotes: adminNotes || "",
      }),
    },
    true
  );
}