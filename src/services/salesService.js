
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
    const message = await response.text();
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

// Categories
export function getCategories() {
  return apiRequest("/Categories");
}

// Products
export function getProducts() {
  return apiRequest("/Products");
}

export function getMyProducts() {
  return apiRequest("/Products/mine");
}

export function getProductById(id) {
  return apiRequest(`/Products/${id}`);
}

export function getProductsByCategory(categoryId) {
  return apiRequest(`/Products/category/${categoryId}`);
}

export function createProduct(data) {
  return apiRequest("/Products", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateProduct(id, data) {
  return apiRequest(`/Products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteProduct(id) {
  return apiRequest(`/Products/${id}`, {
    method: "DELETE",
  });
}
