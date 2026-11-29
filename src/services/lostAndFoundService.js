const RAW_BASE = import.meta.env.VITE_API_BASE_URL;
const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

function getAuthHeaders(isMultipart = false) {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken") ||
    "";

  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }
  return headers;
}

async function parseJsonSafe(res, fallbackMessage) {
  const text = await res.text();
  if (!res.ok) {
    throw new Error(text || `${fallbackMessage} (${res.status})`);
  }
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    throw new Error(
      `${fallbackMessage}: Server returned non-JSON response. Check VITE_API_URL (${API_BASE_URL}) and backend route /api/LostAndFound/reports.`
    );
  }
}

export async function fetchLostAndFoundReports(type) {
  const query = type ? `?type=${encodeURIComponent(type)}` : "";
  const res = await fetch(`${API_BASE_URL}/LostAndFound/reports${query}`, {
    headers: getAuthHeaders(false),
  });
  return parseJsonSafe(res, "Failed to fetch reports");
}

export async function createLostAndFoundReport({
  type,
  title,
  category,
  description,
  location,
  incidentDate,
  imageFile,
}) {
  const formData = new FormData();
  formData.append("Type", String(type));
  formData.append("Title", title);
  if (category) formData.append("Category", category);
  formData.append("Description", description);
  if (location) formData.append("Location", location);
  if (incidentDate) formData.append("IncidentDate", incidentDate);
  formData.append("Image", imageFile);

  const res = await fetch(`${API_BASE_URL}/LostAndFound/reports`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: formData,
  });

  return parseJsonSafe(res, "Failed to submit report");
}

export async function fetchMatchesForItem(itemId) {
  const res = await fetch(
    `${API_BASE_URL}/LostAndFound/reports/${itemId}/matches`,
    {
      headers: getAuthHeaders(false),
    }
  );
  return parseJsonSafe(res, "Failed to fetch matches");
}

export async function submitLostAndFoundClaim({
  lostItemId,
  foundItemId,
  verificationNote,
}) {
  const res = await fetch(`${API_BASE_URL}/LostAndFound/claims`, {
    method: "POST",
    headers: getAuthHeaders(false),
    body: JSON.stringify({
      lostItemId,
      foundItemId,
      verificationNote,
    }),
  });

  return parseJsonSafe(res, "Failed to submit claim");
}

export async function resolveLostAndFoundItem(itemId) {
  const res = await fetch(
    `${API_BASE_URL}/LostAndFound/reports/${itemId}/resolve`,
    {
      method: "PATCH",
      headers: getAuthHeaders(false),
    }
  );
  return parseJsonSafe(res, "Failed to resolve item");
}

export async function deleteLostAndFoundReport(itemId) {
  const res = await fetch(
    `${API_BASE_URL}/LostAndFound/reports/${itemId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(false),
    }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to delete report");
  }
  return true;
}