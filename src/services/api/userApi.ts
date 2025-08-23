import { apiClient } from '@/lib/api-client';
import { UpdateUserDto, UserResponseDto } from '@/types/user';

export class UserApi {
  // Lấy thông tin người dùng hiện tại
  static async getCurrentUser(): Promise<UserResponseDto> {
    try {
      const response = await apiClient.get<UserResponseDto>('/users/me');
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể lấy thông tin người dùng'
      );
    }
  }

  // Lấy thông tin người dùng theo userId
  static async getUserById(userId: string): Promise<UserResponseDto> {
    try {
      const response = await apiClient.get<UserResponseDto>(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể lấy thông tin người dùng'
      );
    }
  }

  // Lấy danh sách tất cả người dùng với phân trang
  static async getAllUsers(page: number = 1, limit: number = 20): Promise<UserResponseDto[]> {
    try {
      const response = await apiClient.get<UserResponseDto[]>(
        `/users?page=${page}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể lấy danh sách người dùng'
      );
    }
  }

  // Tìm kiếm người dùng
  static async searchUsers(query: string, skip: number = 0, limit: number = 20): Promise<UserResponseDto[]> {
    try {
      const response = await apiClient.get<UserResponseDto[]>(
        `/users/search?query=${encodeURIComponent(query)}&skip=${skip}&limit=${limit}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể tìm kiếm người dùng'
      );
    }
  }

  // Cập nhật thông tin người dùng
  static async updateUser(data: UpdateUserDto): Promise<UserResponseDto> {
    try {
      const response = await apiClient.patch<UserResponseDto, UpdateUserDto>(
        '/users/me',
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể cập nhật thông tin người dùng'
      );
    }
  }

  // Tải lên avatar
  static async uploadAvatar(file: File): Promise<UserResponseDto> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<UserResponseDto, FormData>(
        '/users/me/avatar',
        formData
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể tải lên avatar'
      );
    }
  }

  // Tải lên background
  static async uploadBackground(file: File): Promise<UserResponseDto> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<UserResponseDto, FormData>(
        '/users/me/background',
        formData
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể tải lên background'
      );
    }
  }
}