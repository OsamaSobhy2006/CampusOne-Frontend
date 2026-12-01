const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CLUB_MANAGER_ROLES = ["Admin", "Staff"];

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
            data?.detail ||
            data?.message ||
            data?.title ||
            "Something went wrong. Please try again."
        );
    }

    return data;
}

async function clubsRequest(endpoint = "", options = {}) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Clubs${endpoint}`, {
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

// Role helpers matching ClubsController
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

export function canManageClubs() {
    const roles = getUserRoles();
    return roles.some(r =>
        CLUB_MANAGER_ROLES.some(mgr => mgr.toLowerCase() === r.toLowerCase())
    );
}

// Endpoints
export async function getClubs({
    category,
    search,
    includeInactive = false,
    page = 1,
    pageSize = 50
} = {}) {
    const params = new URLSearchParams();

    if (category !== undefined && category !== null && String(category).toLowerCase() !== "all")
        params.set("Category", String(category));

    if (search?.trim())
        params.set("Search", search.trim());

    if (includeInactive && canManageClubs())
        params.set("IncludeInactive", "true");

    params.set("Page", page);
    params.set("PageSize", pageSize);

    const query = params.toString() ? `?${params.toString()}` : "";
    return clubsRequest(query);
}

export async function getClubById(id) {
    return clubsRequest(`/${id}`);
}

export async function getMyClubs() {
    return clubsRequest("/my");
}

export async function joinClub(id) {
    return clubsRequest(`/${id}/join`, {
        method: "POST"
    });
}

export async function leaveClub(id) {
    return clubsRequest(`/${id}/leave`, {
        method: "DELETE"
    });
}

export async function createClub(dto) {
    return clubsRequest("", {
        method: "POST",
        body: JSON.stringify(dto)
    });
}

export async function updateClub(id, dto) {
    return clubsRequest(`/${id}`, {
        method: "PUT",
        body: JSON.stringify(dto)
    });
}

export async function deleteClub(id) {
    return clubsRequest(`/${id}`, {
        method: "DELETE"
    });
}