const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PUBLISHER_ROLES = ["Admin", "Professor", "Staff"];

const CATEGORY_MAP = {
    academic: "Academic",
    administrative: "Administrative",
    events: "Events",
    general: "General"
};

function getAuthHeaders() {
    const token = localStorage.getItem("accessToken");

    if (!token)
        throw new Error("User is not authenticated");

    return {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
    };
}

async function handleResponse(response) {
    if (response.status === 204)
        return null;

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const validationMsg = data?.errors
            ? Object.values(data.errors).flat().join(" | ")
            : null;

        throw new Error(
            validationMsg ||
            data?.message ||
            data?.title ||
            "Something went wrong. Please try again."
        );
    }

    return data;
}

async function announcementsRequest(endpoint = "", options = {}) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Announcements${endpoint}`, {
            ...options,
            headers: {
                ...getAuthHeaders(),
                ...(options.body && {
                    "Content-Type": "application/json"
                }),
                ...options.headers
            }
        });
    } catch {
        throw new Error(
            "Unable to connect to the server. Check that the backend is running."
        );
    }

    return handleResponse(response);
}

// Role helpers matching AnnouncementsController / AnnouncementService
function parseTokenPayload() {
    const token = localStorage.getItem("accessToken");
    if (!token) return null;

    try {
        const part = token.split(".")[1];
        if (!part) return null;
        return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    } catch {
        return null;
    }
}

export function getUserRoles() {
    const payload = parseTokenPayload();
    if (!payload) return [];

    const roles = [
        payload.role,
        payload.roles,
        payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]
    ]
        .flat()
        .filter(Boolean);

    return roles.map(String);
}

export function getCurrentUserId() {
    const payload = parseTokenPayload();
    if (!payload) return null;

    const id =
        payload.sub ??
        payload.nameid ??
        payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

    return id ? String(id) : null;
}

export function canPublishAnnouncements() {
    const roles = getUserRoles();
    return roles.some(r =>
        PUBLISHER_ROLES.some(pub => pub.toLowerCase() === r.toLowerCase())
    );
}

export function isAdminUser() {
    return getUserRoles().some(r => r.toLowerCase() === "admin");
}

export function canManageAnnouncement(announcement) {
    if (!canPublishAnnouncements()) return false;
    if (isAdminUser()) return true;

    const userId = getCurrentUserId();
    const ownerId = announcement?.createdByUserId ?? announcement?.CreatedByUserId;
    if (!userId || !ownerId) return true; // backend still checks ownership (403)

    return String(ownerId) === String(userId);
}

export function toBackendCategory(category) {
    if (!category) return "General";
    const key = String(category).toLowerCase();
    return CATEGORY_MAP[key] ?? "General";
}

// Endpoints
export async function getAnnouncements({
    category,
    search,
    includeInactive = false,
    page = 1,
    pageSize = 20
} = {}) {
    const params = new URLSearchParams();

    if (category && String(category).toLowerCase() !== "all")
        params.set("Category", toBackendCategory(category));

    if (search?.trim())
        params.set("Search", search.trim());

    if (includeInactive && isAdminUser())
        params.set("IncludeInactive", "true");

    params.set("Page", page);
    params.set("PageSize", pageSize);

    const query = params.toString() ? `?${params.toString()}` : "";
    return announcementsRequest(query);
}

export async function getAnnouncementById(id) {
    return announcementsRequest(`/${id}`);
}

export async function createAnnouncement(dto) {
    return announcementsRequest("", {
        method: "POST",
        body: JSON.stringify({
            ...dto,
            category: toBackendCategory(dto.category)
        })
    });
}

export async function updateAnnouncement(id, dto) {
    return announcementsRequest(`/${id}`, {
        method: "PUT",
        body: JSON.stringify({
            ...dto,
            category: toBackendCategory(dto.category)
        })
    });
}

export async function deleteAnnouncement(id) {
    return announcementsRequest(`/${id}`, {
        method: "DELETE"
    });
}