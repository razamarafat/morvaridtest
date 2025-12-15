
import { secureStorage } from './secureStorage';

const API_BASE_URL = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = secureStorage.getToken();

  // Fix for: Property 'Authorization' does not exist on type 'HeadersInit'.
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    if (secureStorage.isTokenExpired(token)) {
      secureStorage.removeToken();
      window.location.href = '/#/login';
      throw new ApiError(401, 'توکن منقضی شده است. لطفاً دوباره وارد شوید.');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      error: 'خطای ناشناخته رخ داده است',
    }));
    throw new ApiError(response.status, errorData.error || 'خطا در برقراری ارتباط با سرور');
  }

  if (response.headers.get('Content-Type')?.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
    return response.blob();
  }
  
  if (response.status === 204 || response.headers.get('Content-Length') === '0') {
    return null;
  }

  return response.json();
}


export const api = {
  // AUTH
  login: (username: string, password: string) =>
    fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getCurrentUser: () => fetchWithAuth('/auth/me'),

  logout: async () => {
    await fetchWithAuth('/auth/logout', { method: 'POST' });
    secureStorage.removeToken();
  },

  // USERS
  getUsers: () => fetchWithAuth('/users'),
  createUser: (data: any) => fetchWithAuth('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: number, data: any) => fetchWithAuth(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: number) => fetchWithAuth(`/users/${id}`, { method: 'DELETE' }),

  // FARMS
  getFarms: () => fetchWithAuth('/farms'),
  
  // INVOICES
  getInvoices: (params?: any) => {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return fetchWithAuth(`/invoices${query}`);
  },
  getInvoiceHistory: (params: any) => {
    const query = new URLSearchParams(params);
    return fetchWithAuth(`/invoices/history?${query}`);
  },
  createInvoice: (data: any) => fetchWithAuth('/invoices', { method: 'POST', body: JSON.stringify(data) }),
  deleteInvoice: (id: number) => fetchWithAuth(`/invoices/${id}`, { method: 'DELETE' }),
  exportInvoicesToExcel: async (params: any): Promise<Blob> => {
    const query = new URLSearchParams(params);
    return fetchWithAuth(`/invoices/export/excel?${query}`, {
      headers: {
        'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    }) as Promise<Blob>;
  },

  // DAILY RECORDS
  getDailyRecords: (params?: any) => {
      const query = params ? `?${new URLSearchParams(params)}` : '';
      return fetchWithAuth(`/daily-records${query}`);
  },
  getPreviousStock: (farmId: number, date: string) =>
      fetchWithAuth(`/daily-records/previous-stock/${farmId}?date=${date}`),

  createDailyRecord: (data: any) =>
      fetchWithAuth('/daily-records', {
          method: 'POST',
          body: JSON.stringify(data),
      }),

  // PRODUCTS
  getProducts: () => fetchWithAuth('/products'),

  // SETTINGS
  getLogo: () => fetchWithAuth('/settings/logo'),

  // HEALTH
  health: () => fetch(`${API_BASE_URL}/health`).then((r) => r.json()),
};