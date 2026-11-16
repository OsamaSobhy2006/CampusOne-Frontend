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

async function handleResponse(response) {
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.title ||
            "Something went wrong. Please try again."
        );
    }

    return data;
}

async function chatRequest(endpoint, options = {}) {
    let response;

    try {
        response = await fetch(`${API_BASE_URL}/Chat${endpoint}`, {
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

export async function searchChatUsers(search = "") {
    const params = new URLSearchParams();

    if (search.trim())
        params.set("search", search.trim());

    const query = params.toString()
        ? `?${params.toString()}`
        : "";

    return chatRequest(`/users${query}`);
}

export async function getConversations(page = 1, pageSize = 20) {
    return chatRequest(
        `/conversations?page=${page}&pageSize=${pageSize}`
    );
}

export async function createPrivateConversation(userId) {
    return chatRequest("/conversations/private", {
        method: "POST",
        body: JSON.stringify({ userId })
    });
}

export async function getMessages(conversationId) {
    return chatRequest(
        `/conversations/${conversationId}/messages`
    );
}

export async function sendMessage(conversationId, content) {
    return chatRequest(
        `/conversations/${conversationId}/messages`,
        {
            method: "POST",
            body: JSON.stringify({ content })
        }
    );
}
