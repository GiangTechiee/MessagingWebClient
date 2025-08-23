import { apiClient } from "@/lib/api-client";
import {
  NotificationResponse,
  CreateNotificationRequest,
  UpdateNotificationRequest,
} from "@/types/notification";

export class NotificationApi {
  async getNotifications(): Promise<NotificationResponse[]> {
    const response = await apiClient.get<NotificationResponse[]>('/notifications');
    return response.data;
  }

  async getNotificationById(notificationId: string): Promise<NotificationResponse> {
    const response = await apiClient.get<NotificationResponse>(`/notifications/${notificationId}`);
    return response.data;
  }

  async createNotification(data: CreateNotificationRequest): Promise<NotificationResponse> {
    const response = await apiClient.post<NotificationResponse>('/notifications', data);
    return response.data;
  }

  async markAsRead(notificationId: string): Promise<NotificationResponse> {
    try {
      const response = await apiClient.patch<NotificationResponse, UpdateNotificationRequest>(
        `/notifications/${notificationId}`,
        { isRead: true }
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : 'Không thể đánh dấu thông báo đã đọc'
      );
    }
  }

  async updateNotification(
    notificationId: string,
    data: UpdateNotificationRequest,
  ): Promise<NotificationResponse> {
    const response = await apiClient.patch<NotificationResponse, UpdateNotificationRequest>(
      `/notifications/${notificationId}`,
      data
    );
    return response.data;
  }

  async deleteNotification(notificationId: string): Promise<NotificationResponse> {
    const response = await apiClient.delete<NotificationResponse>(`/notifications/${notificationId}`);
    return response.data;
  }
}

export const notificationApi = new NotificationApi();