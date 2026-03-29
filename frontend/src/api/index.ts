import type { AuthState } from '../types';
import { useAuthStore } from '../store/authStore';
import type { Listing, PaginatedListings } from '../types';

import { API_BASE_URL } from '../constants';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(response.status, errorData.detail || 'An error occurred');
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const listingsApi = {
  search: (params: Record<string, any>) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value.toString());
      }
    });
    return request<PaginatedListings>(`/listings?${query.toString()}`);
  },
  
  getById: (id: string) => request<Listing>(`/listings/${id}`),

  create: (data: any) =>
    request<Listing>('/listings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: any) =>
    request<Listing>(`/listings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    request<void>(`/listings/${id}`, {
      method: 'DELETE',
    }),
    
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ url: string }>('/listings/upload-image', {
      method: 'POST',
      body: formData,
    });
  },
};

export const authApi = {
  login: (credentials: any) => 
    request<{ access_token: string; token_type: string }>('/auth/token', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
    
  register: (data: any) =>
    request<{ access_token: string; token_type: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
  getProfile: () => request<any>('/auth/me'),
  
  updateProfile: (data: any) => 
    request<any>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
