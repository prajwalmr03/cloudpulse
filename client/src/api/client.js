const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export const api = async (path, { method = 'GET', body } = {}) => {
  const token = localStorage.getItem('token');

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  // A successful delete sends nothing back
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  // The login has expired, so go back to the login page
  if (response.status === 401 && token) {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }

  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
};