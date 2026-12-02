const API_BASE = import.meta.env.VITE_API_BASE_URL;

function getAuthHeaders() {
    const token = localStorage.getItem('accessToken');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

export async function sendSupportMessage(subject, message) {
    const res = await fetch(`${API_BASE}/support`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ subject, message }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to send support message');
    return data;
}

export async function getMySupportMessages() {
    const res = await fetch(`${API_BASE}/support/my`, {
        headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => []);
    if (!res.ok) throw new Error(data.message || 'Failed to load support messages');
    return data;
}

export async function getAllSupportMessages() {
    const res = await fetch(`${API_BASE}/support`, {
        headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => []);
    if (!res.ok) throw new Error(data.message || 'Failed to load support tickets');
    return data;
}

export async function replySupportMessage(id, reply) {
    const res = await fetch(`${API_BASE}/support/${id}/reply`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reply }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to send reply');
    return data;
}