const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || data.error || 'Request failed',
      response.status,
      data
    );
  }

  return data;
}

export const palletApi = {
  create: (payload) =>
    request('/pallets', { method: 'POST', body: JSON.stringify(payload) }),

  getAvailable: () => request('/pallets?status=Available'),

  issue: (palletId, issuanceDate) =>
    request(`/pallets/${palletId}/issue`, {
      method: 'POST',
      body: JSON.stringify({ issuanceDate }),
    }),
};

export const reportApi = {
  available: () => request('/reports/available'),
  issued: () => request('/reports/issued'),
  ageing: () => request('/reports/ageing'),
};

export const inventoryApi = {
  get: () => request('/inventory'),
};

export const logApi = {
  get: (params = {}) => {
    const query = new URLSearchParams();
    if (params.action) query.set('action', params.action);
    if (params.palletId) query.set('palletId', params.palletId);
    if (params.limit) query.set('limit', params.limit);
    const qs = query.toString();
    return request(`/logs${qs ? `?${qs}` : ''}`);
  },
};

// Backward-compatible named exports
export const createPallet = palletApi.create;
export const getAvailablePallets = palletApi.getAvailable;
export const issuePallet = palletApi.issue;
export const getAvailableReport = reportApi.available;
export const getIssuedReport = reportApi.issued;
export const getAgeingReport = reportApi.ageing;
