
const API_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function apiRequest(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error("API URL is missing. Check your .env file.");
  }

  const token = localStorage.getItem("accessToken");

  if (!token) {
    throw new Error("Please login first.");
  }

  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(
        options.body && !isFormData
          ? { "Content-Type": "application/json" }
          : {}
      ),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.title ||
      (typeof data === "string" ? data : null) ||
      `Request failed (${response.status})`;

    throw new Error(message);
  }

  return data;
}

export function getFeaturedBooks() {
  return apiRequest("/Books/featured");
}

export function searchBooks(query) {
  return apiRequest(`/Books/search?q=${encodeURIComponent(query)}`);
}

export function createBook(book) {
  return apiRequest("/Books", {
    method: "POST",
    body: JSON.stringify(book),
  });
}

export function updateBook(id, book) {
  return apiRequest(`/Books/${id}`, {
    method: "PUT",
    body: JSON.stringify(book),
  });
}

export function uploadBookPdf(id, file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest(`/Books/${id}/upload-pdf`, {
    method: "POST",
    body: formData,
  });
}

export function deleteBook(id) {
  return apiRequest(`/Books/${id}`, {
    method: "DELETE",
  });
}
