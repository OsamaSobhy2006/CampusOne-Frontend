
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function getAuthHeaders() {
    const token = localStorage.getItem("accessToken");

    if (!token)
        throw new Error("User is not authenticated");

    return {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
    };
}

export async function loginUser(email, password) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
    } catch {
        throw new Error("Unable to connect to the server. Check that the backend is running.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok)
        throw new Error(data?.message || data?.title || "Invalid Email or Password");

    if (!data?.token || !data?.expiresAt || !data?.email || !Array.isArray(data?.roles))
        throw new Error("The server returned an invalid login response.");

    if (new Date(data.expiresAt).getTime() <= Date.now())
        throw new Error("The server returned expired token.");

    localStorage.setItem('accessToken', data.token);
    localStorage.setItem('tokenExpiresAt', data.expiresAt);
    localStorage.setItem('userEmail', data.email);
    localStorage.setItem('userRoles', JSON.stringify(data.roles));

    return data;
}

export async function getCurrentUser() {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/me`, {
            method: 'GET',
            headers: {
                ...getAuthHeaders()
            }
        });
    } catch {
        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok)
        throw new Error(data?.message || "Unable to get user information.");

    return data;
}

export async function changePassword(
    currentPassword,
    newPassword,
    confirmNewPassword
) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/change-password`, {
            method: 'POST',
            headers: {
                ...getAuthHeaders(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword,
                newPassword,
                confirmNewPassword
            })
        });
    } catch {
        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const errors = data?.errors;

        throw new Error(
            Array.isArray(errors)
                ? errors.join(", ")
                : data?.message || data?.title || "Unable to change password."
        );
    }

    return data;
}

export async function uploadProfilePicture(file) {
    if (!file)
        throw new Error("Please select an image.");

    const formData = new FormData();
    formData.append("file", file);

    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/upload-profile-picture`, {
            method: 'POST',
            headers: {
                ...getAuthHeaders()
            },
            body: formData
        });
    } catch {
        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message || data?.title || "Unable to upload profile picture."
        );
    }

    return data;
}

export function getProfilePictureUrl(userId, version = Date.now()) {
    if (!userId)
        return null;

    return `${API_BASE_URL}/Auth/profile-picture/${encodeURIComponent(userId)}?v=${version}`;
}
