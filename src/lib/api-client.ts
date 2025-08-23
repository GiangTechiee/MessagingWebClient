import { IResponse, ErrorResponse } from '../types/api';
import { AuthResponse } from '../types/auth';

export class ApiClient {
  private readonly baseUrl: string;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string | null) => void> = [];

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') {
    if (!baseUrl) {
      throw new Error('API base URL is not defined. Please set NEXT_PUBLIC_API_URL in your environment variables.');
    }
    this.baseUrl = baseUrl;
  }

  private async handleResponse<T>(response: Response, init: RequestInit, endpoint: string): Promise<IResponse<T>> {
    const data = await response.json();
    if (!response.ok) {
      console.log(`❌ API Error: ${response.status} ${endpoint}`, data);
      
      // Skip token refresh logic for login endpoint
      if (response.status === 401 && !endpoint.includes('/auth/login')) {
        console.log('🔑 401 detected, attempting token refresh...');
        const newAccessToken = await this.handleTokenRefresh();
        if (!newAccessToken) {
          // Clear auth data and redirect to login
          console.log('❌ Token refresh failed, clearing auth data');
          this.clearAuthData();
          throw new Error('Session expired. Please login again.');
        }
        console.log('✅ Token refreshed, retrying original request');
        // Retry the original request with the new token
        return await this.retryRequest<T>(response.url, init);
      }
      const errorData = data as ErrorResponse;
      throw new Error(
        Array.isArray(errorData.message) ? errorData.message.join(', ') : errorData.message || 'Có lỗi xảy ra từ máy chủ.',
      );
    }
    return data as IResponse<T>;
  }

  private async handleTokenRefresh(): Promise<string | null> {
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.refreshSubscribers.push(resolve);
      });
    }

    this.isRefreshing = true;

    try {
      console.log('🔄 Attempting to refresh token...');
      
      const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // This will include the httpOnly cookie
      });
      
      console.log('🔄 Refresh token response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Refresh token successful');
        
        const newAccessToken = (data as IResponse<AuthResponse>).data.accessToken;
        sessionStorage.setItem('access_token', newAccessToken);
        this.refreshSubscribers.forEach((callback) => callback(newAccessToken));
        this.refreshSubscribers = [];
        return newAccessToken;
      } else {
        // Refresh token failed
        console.log('❌ Refresh token failed:', response.status);
        const errorData = await response.json().catch(() => ({}));
        console.log('❌ Refresh error details:', errorData);
        
        this.refreshSubscribers.forEach((callback) => callback(null));
        this.refreshSubscribers = [];
        this.clearAuthData();
        return null;
      }
    } catch (err) {
      console.error('❌ Refresh token error:', err);
      this.refreshSubscribers.forEach((callback) => callback(null));
      this.refreshSubscribers = [];
      this.clearAuthData();
      return null;
    } finally {
      this.isRefreshing = false;
    }
  }

  private clearAuthData(): void {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('avatar');
  }

  private async retryRequest<T>(url: string, init: RequestInit): Promise<IResponse<T>> {
    const accessToken = sessionStorage.getItem('access_token');
    const response = await fetch(url, {
      ...init,
      headers: {
        ...init.headers,
        'Content-Type': 'application/json',
        Authorization: accessToken ? `Bearer ${accessToken}` : '',
      },
      credentials: 'include',
    });
    
    // Extract endpoint from URL for the retry
    const endpoint = url.replace(this.baseUrl, '');
    return this.handleResponse<T>(response, init, endpoint);
  }

  async get<T>(endpoint: string, headers: HeadersInit = {}): Promise<IResponse<T>> {
    const accessToken = sessionStorage.getItem('access_token');
    const init: RequestInit = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: accessToken ? `Bearer ${accessToken}` : '',
        ...headers,
      },
      credentials: 'include',
    };
    const response = await fetch(`${this.baseUrl}${endpoint}`, init);
    return this.handleResponse<T>(response, init, endpoint);
  }

  async post<T, D = unknown>(endpoint: string, body?: D, headers: HeadersInit = {}): Promise<IResponse<T>> {
  const accessToken = sessionStorage.getItem('access_token');
  const isFormData = body instanceof FormData;
  
  const init: RequestInit = {
    method: 'POST',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Authorization: accessToken ? `Bearer ${accessToken}` : '',
      ...headers,
    },
    body: isFormData ? body as FormData : (body ? JSON.stringify(body) : undefined),
    credentials: 'include',
  };
  const response = await fetch(`${this.baseUrl}${endpoint}`, init);
  return this.handleResponse<T>(response, init, endpoint);
}

  async put<T, D>(endpoint: string, body: D, headers: HeadersInit = {}): Promise<IResponse<T>> {
    const accessToken = sessionStorage.getItem('access_token');
    const init: RequestInit = {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: accessToken ? `Bearer ${accessToken}` : '',
        ...headers,
      },
      body: JSON.stringify(body),
      credentials: 'include',
    };
    const response = await fetch(`${this.baseUrl}${endpoint}`, init);
    return this.handleResponse<T>(response, init, endpoint);
  }

  async patch<T, D>(endpoint: string, body: D, headers: HeadersInit = {}): Promise<IResponse<T>> {
  const accessToken = sessionStorage.getItem('access_token');
  const isFormData = body instanceof FormData;
  
  const init: RequestInit = {
    method: 'PATCH',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Authorization: accessToken ? `Bearer ${accessToken}` : '',
      ...headers,
    },
    body: isFormData ? body as FormData : JSON.stringify(body),
    credentials: 'include',
  };
  const response = await fetch(`${this.baseUrl}${endpoint}`, init);
  return this.handleResponse<T>(response, init, endpoint);
}

  async delete<T>(endpoint: string, headers: HeadersInit = {}): Promise<IResponse<T>> {
    const accessToken = sessionStorage.getItem('access_token');
    const init: RequestInit = {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: accessToken ? `Bearer ${accessToken}` : '',
        ...headers,
      },
      credentials: 'include',
    };
    const response = await fetch(`${this.baseUrl}${endpoint}`, init);
    return this.handleResponse<T>(response, init, endpoint);
  }
}

export const apiClient = new ApiClient();