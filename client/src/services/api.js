const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function submitReport(report) {
  const response = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(report)
  });
  if (!response.ok) throw new Error('Failed to submit report');
  return response.json();
}

export async function bulkSyncReports(reports) {
  const response = await fetch(`${API_BASE}/reports/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reports })
  });
  if (!response.ok) throw new Error('Bulk sync failed');
  return response.json();
}

export async function fetchReports(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val) params.append(key, val);
  });
  const response = await fetch(`${API_BASE}/reports?${params}`, {
    headers: getHeaders()
  });
  if (!response.ok) throw new Error('Failed to fetch reports');
  return response.json();
}

export async function fetchStats() {
  const response = await fetch(`${API_BASE}/reports/stats`, {
    headers: getHeaders()
  });
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}

export async function updateReport(id, updates) {
  const response = await fetch(`${API_BASE}/reports/${id}`, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify(updates)
  });
  if (!response.ok) throw new Error('Failed to update report');
  return response.json();
}

export async function login(username, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Login failed');
  }
  const data = await response.json();
  localStorage.setItem('auth_token', data.token);
  return data;
}

export async function verifyToken() {
  const response = await fetch(`${API_BASE}/auth/verify`, {
    headers: getHeaders()
  });
  return response.ok;
}

export function logout() {
  localStorage.removeItem('auth_token');
}

export function isAuthenticated() {
  return !!localStorage.getItem('auth_token');
}
