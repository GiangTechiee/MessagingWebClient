import { IResponse, ErrorResponse } from '../types/api';
import { AuthResponse } from '../types/auth';

export class ApiClient {
  private readonly baseUrl: string;
  private isRefreshing = false;
  private refreshSubscribers: Array<(token: string | null) => void> = [];
  private refreshTimer: NodeJS.Timeout | null = null;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') {
    if (!baseUrl) {
      throw new Error('API base URL is not defined. Please set NEXT_PUBLIC_API_URL in your environment variables.');
    }
    this.baseUrl = baseUrl;
    this.initAutoRefresh();
  }

  private initAutoRefresh(): void {
    // Chỉ chạy ở client side
    if (typeof window === 'undefined') return;

    // Check token và start timer
    const checkAndStartTimer = () => {
      if (this.refreshTimer) clearInterval(this.refreshTimer);
      
      const token = sessionStorage.getItem('access_token');
      if (token) {
        this.refreshTimer = setInterval(() => {
          this.handleTokenRefresh();
        }, 55 * 60 * 1000); // 55 phút
      }
    };

    // Start ngay lập tức
    checkAndStartTimer();

    // Listen storage changes để sync giữa các tab
    window.addEventListener('storage', (e) => {
      if (e.key === 'access_token') {
        checkAndStartTimer();
      }
    });
  }

  private async handleResponse<T>(response: Response, init: RequestInit, endpoint: string): Promise<IResponse<T>> {
    const data = await response.json();
    if (!response.ok) {
      
      if (response.status === 401 && !endpoint.includes('/auth/login')) {
        const newAccessToken = await this.handleTokenRefresh();
        if (!newAccessToken) {
          this.clearAuth();
          throw new Error('Session expired. Please login again.');
        }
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
      const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        const newAccessToken = (data as IResponse<AuthResponse>).data.accessToken;
        sessionStorage.setItem('access_token', newAccessToken);
        this.refreshSubscribers.forEach((callback) => callback(newAccessToken));
        this.refreshSubscribers = [];
        return newAccessToken;
      } else {
        this.refreshSubscribers.forEach((callback) => callback(null));
        this.refreshSubscribers = [];
        this.clearAuth();
        return null;
      }
    } catch (err) {
      console.error('❌ Refresh token error:', err);
      this.refreshSubscribers.forEach((callback) => callback(null));
      this.refreshSubscribers = [];
      this.clearAuth();
      return null;
    } finally {
      this.isRefreshing = false;
    }
  }

  private clearAuth(): void {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('avatar');
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  // Gọi khi login thành công
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public setAuth(token: string, userData: any): void {
    sessionStorage.setItem('access_token', token);
    sessionStorage.setItem('user', JSON.stringify(userData));
    this.initAutoRefresh(); // Restart timer
  }

  // Gọi khi logout
  public logout(): void {
    this.clearAuth();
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