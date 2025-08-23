import { apiClient } from "@/lib/api-client";
import { Login, Register, ResetPassword, AuthResponse } from "@/types/auth";
import { IResponse } from "@/types/api";

export class AuthApi {
  // Đăng nhập
  static async login(credentials: Login): Promise<IResponse<AuthResponse>> {
    return apiClient.post<AuthResponse>("/auth/login", credentials);
  }

  // Đăng ký
  static async register(userData: Register): Promise<IResponse<{ user: AuthResponse }>> {
    return apiClient.post<{ user: AuthResponse }>("/auth/register", userData);
  }

  // Quên mật khẩu
  static async forgotPassword(email: string): Promise<IResponse<{ message: string }>> {
    return apiClient.post<{ message: string }>("/auth/forgot-password", { email });
  }

  // Đặt lại mật khẩu
  static async resetPassword(resetData: ResetPassword): Promise<IResponse<{ message: string }>> {
    return apiClient.post<{ message: string }>("/auth/reset-password", resetData);
  }

  // Làm mới token
  static async refreshToken(): Promise<IResponse<{ accessToken: string; user: AuthResponse }>> {
    return apiClient.post<{ accessToken: string; user: AuthResponse }>("/auth/refresh-token");
  }

  // Đăng xuất hiện tại
  static async logout(): Promise<IResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<{ message: string }>("/auth/logout");
      this.clearAuthData();
      return response;
    } catch (error) {
      // Clear data anyway if logout fails
      this.clearAuthData();
      throw error;
    }
  }

  // Đăng xuất tất cả thiết bị
  static async logoutAll(): Promise<IResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<{ message: string }>("/auth/logout-all");
      this.clearAuthData();
      return response;
    } catch (error) {
      // Clear data anyway if logout fails
      this.clearAuthData();
      throw error;
    }
  }

  // Xác thực email
  static async verifyEmail(token: string): Promise<IResponse<{ message: string }>> {
    return apiClient.get<{ message: string }>(`/auth/verify-email/${token}`);
  }

  // Helper functions để xử lý session storage
  static saveAuthData(authResponse: AuthResponse): void {
    sessionStorage.setItem("access_token", authResponse.accessToken);
    const userData = {
      userId: authResponse.userId,
      username: authResponse.username,
      email: authResponse.email,
      fullName: authResponse.fullName,
      role: authResponse.role,
    };
    sessionStorage.setItem("user", JSON.stringify(userData));
    if (authResponse.avatar) {
      sessionStorage.setItem("avatar", authResponse.avatar);
    }
  }

  static clearAuthData(): void {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("avatar");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  static getStoredUser(): any {
    const userData = sessionStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    return !!sessionStorage.getItem("access_token");
  }
}