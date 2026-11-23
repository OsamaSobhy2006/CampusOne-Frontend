import * as signalR from '@microsoft/signalr';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function getAuthToken() {
  return localStorage.getItem('accessToken') || '';
}

async function apiRequest(path, options = {}) {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.message ||
      data?.title ||
      `Emergency API error (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const emergencyApi = {
  trigger(payload) {
    return apiRequest('/emergency/trigger', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMyActive() {
    return apiRequest('/emergency/active/me', {
      method: 'GET',
    });
  },

  getActiveIncidents() {
    return apiRequest('/emergency/active', {
      method: 'GET',
    });
  },

  getHistory(category = '', status = '') {
    const params = new URLSearchParams();
    if (category !== '' && category !== null && category !== undefined) {
      params.append('category', category);
    }
    if (status !== '' && status !== null && status !== undefined) {
      params.append('status', status);
    }
    const query = params.toString();
    return apiRequest(`/emergency/history${query ? `?${query}` : ''}`, {
      method: 'GET',
    });
  },

  updateStatus(incidentId, payload) {
    return apiRequest(`/emergency/${incidentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateLocation(payload) {
    return apiRequest('/emergency/location', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export function createEmergencyHubConnection() {
  return new signalR.HubConnectionBuilder()
    .withUrl(`${API_BASE}/hubs/emergency`, {
      accessTokenFactory: () => getAuthToken(),
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();
}