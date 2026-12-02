/**
 * Centralized API client for NEEV Public & Admin CMS endpoints.
 * Uses HttpOnly cookie sessions (`credentials: 'include'`) — zero secrets stored in client code.
 */
async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Public
  getPublicBootstrap: () => request('/api/public/bootstrap'),

  // Auth
  getAuthStatus: () => request('/api/auth/status'),
  setupAdmin: (payload) =>
    request('/api/auth/setup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  updateProfile: (payload) =>
    request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request('/api/auth/password', { method: 'PUT', body: JSON.stringify(payload) }),

  // Admin Overview
  getOverview: () => request('/api/admin/overview'),

  // Admin Projects
  getAdminProjects: () => request('/api/admin/projects'),
  createProject: (payload) =>
    request('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id, payload) =>
    request(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id) => request(`/api/admin/projects/${id}`, { method: 'DELETE' }),
  reorderProjects: (orderedIds) =>
    request('/api/admin/projects/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),

  // Admin Teams
  getAdminTeams: () => request('/api/admin/teams'),
  createTeam: (payload) =>
    request('/api/admin/teams', { method: 'POST', body: JSON.stringify(payload) }),
  updateTeam: (id, payload) =>
    request(`/api/admin/teams/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTeam: (id) => request(`/api/admin/teams/${id}`, { method: 'DELETE' }),
  reorderTeams: (orderedIds) =>
    request('/api/admin/teams/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),

  // Admin Members
  getAdminMembers: () => request('/api/admin/members'),
  createMember: (payload) =>
    request('/api/admin/members', { method: 'POST', body: JSON.stringify(payload) }),
  updateMember: (id, payload) =>
    request(`/api/admin/members/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMember: (id) => request(`/api/admin/members/${id}`, { method: 'DELETE' }),
  reorderMembers: (orderedIds) =>
    request('/api/admin/members/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),

  // Admin Website Content
  getAdminContent: () => request('/api/admin/content'),
  updateContentSection: (key, value) =>
    request(`/api/admin/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    }),

  // Admin Media & Presentations
  getAdminMedia: () => request('/api/admin/media'),
  uploadMedia: (file, { projectId = '', published = true } = {}) => {
    const fd = new FormData();
    fd.append('file', file);
    if (projectId) fd.append('projectId', String(projectId));
    fd.append('published', published ? '1' : '0');
    return request('/api/admin/media/upload', { method: 'POST', body: fd });
  },
  replaceMedia: (id, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/api/admin/media/${id}/replace`, { method: 'PUT', body: fd });
  },
  updateMediaMeta: (id, payload) =>
    request(`/api/admin/media/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteMedia: (id) => request(`/api/admin/media/${id}`, { method: 'DELETE' }),
};
