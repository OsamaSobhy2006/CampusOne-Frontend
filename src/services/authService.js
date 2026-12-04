
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Get authentication headers
function getAuthHeaders() {
    const token = localStorage.getItem("accessToken");

    if (!token) {
        throw new Error("No access token found. Please login again.");
    }

    return {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
    };
}

// Login
export async function loginUser(email, password) {
    if (!API_BASE_URL) {
        throw new Error("API URL is missing. Check your .env file.");
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify({ email, password })
        });
    } catch (error) {
        console.error("Login connection error:", error);

        throw new Error(
            "Unable to connect to the server. Check that the backend is running."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.title ||
            "Invalid Email or Password"
        );
    }

    if (
        !data?.token ||
        !data?.expiresAt ||
        !data?.email ||
        !Array.isArray(data?.roles)
    ) {
        throw new Error("The server returned an invalid login response.");
    }

    if (new Date(data.expiresAt).getTime() <= Date.now()) {
        throw new Error("The server returned expired token.");
    }

    // Save authentication data
    localStorage.setItem("accessToken", data.token);
    localStorage.setItem("tokenExpiresAt", data.expiresAt);
    localStorage.setItem("userEmail", data.email);
    localStorage.setItem("userRoles", JSON.stringify(data.roles));

    return data;
}

// Get current logged-in user
export async function getCurrentUser() {
    if (!API_BASE_URL) {
        throw new Error("API URL is missing. Check your .env file.");
    }

    const headers = getAuthHeaders();

    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/me`, {
            method: "GET",
            headers
        });
    } catch (error) {
        console.error("Get current user connection error:", error);

        throw new Error(
            "Unable to connect to the server. Check the API URL and backend."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.title ||
            `Unable to get user information. Status: ${response.status}`
        );
    }

    // Update user information from backend
    if (Array.isArray(data?.roles)) {
        localStorage.setItem(
            "userRoles",
            JSON.stringify(data.roles)
        );
    }

    if (data?.email) {
        localStorage.setItem("userEmail", data.email);
    }

    return data;
}

// Change password
export async function changePassword(
    currentPassword,
    newPassword,
    confirmNewPassword
) {
    if (!API_BASE_URL) {
        throw new Error("API URL is missing. Check your .env file.");
    }

    const headers = getAuthHeaders();

    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Auth/change-password`, {
            method: "POST",
            headers: {
                ...headers,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                currentPassword,
                newPassword,
                confirmNewPassword
            })
        });
    } catch (error) {
        console.error("Change password connection error:", error);

        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const errors = data?.errors;

        throw new Error(
            Array.isArray(errors)
                ? errors.join(", ")
                : data?.message ||
                  data?.title ||
                  "Unable to change password."
        );
    }

    return data;
}

// Upload profile picture
export async function uploadProfilePicture(file) {
    if (!file) {
        throw new Error("Please select an image.");
    }

    if (!API_BASE_URL) {
        throw new Error("API URL is missing. Check your .env file.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const headers = getAuthHeaders();

    let response;

    try {
        response = await fetch(
            `${API_BASE_URL}/Auth/upload-profile-picture`,
            {
                method: "POST",
                headers,
                body: formData
            }
        );
    } catch (error) {
        console.error("Upload profile picture connection error:", error);

        throw new Error("Unable to connect to the server.");
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.title ||
            "Unable to upload profile picture."
        );
    }

    return data;
}

// Get profile picture URL
export function getProfilePictureUrl(userId, version = Date.now()) {
    if (!userId) {
        return null;
    }

    return `${API_BASE_URL}/Auth/profile-picture/${encodeURIComponent(userId)}?v=${version}`;
}

export async function forgotPassword(email) {
  const res = await fetch(`${API_BASE_URL}/Auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Unable to send password reset email.');
  }
  return data;
}

export async function resetPassword({ email, token, newPassword }) {
  const res = await fetch(`${API_BASE_URL}/Auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, token, newPassword }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg =
      data.message ||
      (Array.isArray(data.errors) ? data.errors.join(' ') : '') ||
      'Unable to reset password.';
    throw new Error(errMsg);
  }
  return data;
}