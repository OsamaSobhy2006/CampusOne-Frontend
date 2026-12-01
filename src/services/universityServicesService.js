const API_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const STATUS_TO_CODE = {
  1: 1,
  "1": 1,
  pending: 1,
  2: 2,
  "2": 2,
  underreview: 2,
  "under review": 2,
  3: 3,
  "3": 3,
  inprogress: 3,
  "in progress": 3,
  4: 4,
  "4": 4,
  approved: 4,
  5: 5,
  "5": 5,
  rejected: 5,
  6: 6,
  "6": 6,
  completed: 6,
  7: 7,
  "7": 7,
  cancelled: 7,
  canceled: 7,
};

const PRIORITY_TO_CODE = {
  1: 1,
  "1": 1,
  low: 1,
  2: 2,
  "2": 2,
  normal: 2,
  3: 3,
  "3": 3,
  high: 3,
  4: 4,
  "4": 4,
  urgent: 4,
};

function normalizeRequest(item) {
  if (!item || typeof item !== "object") return item;

  const rawStatus = String(item.status ?? "").trim().toLowerCase();
  const rawPriority = String(item.priority ?? "").trim().toLowerCase();

  return {
    ...item,
    status: STATUS_TO_CODE[rawStatus] ?? item.status,
    priority: PRIORITY_TO_CODE[rawPriority] ?? item.priority,
  };
}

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
export async function createServiceRequest(requestData) {
  const data = await apiRequest(
    "/ServiceRequests",
    {
      method: "POST",
      body: JSON.stringify(requestData),
    },
    true
  );

  return normalizeRequest(data);
}

// Get logged-in student's requests
export async function getMyServiceRequests() {
  const data = await apiRequest("/ServiceRequests/my-requests", {}, true);
  return Array.isArray(data) ? data.map(normalizeRequest) : [];
}

// Get all service requests (Admin only)
export async function getAllServiceRequests() {
  const data = await apiRequest("/ServiceRequests/all", {}, true);
  return Array.isArray(data) ? data.map(normalizeRequest) : [];
}

// Update service request status (Admin only)
export async function updateServiceRequestStatus(requestId, status, adminNotes) {
  const data = await apiRequest(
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

  return normalizeRequest(data);
}