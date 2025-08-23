export enum NotificationType {
  MESSAGE = 'MESSAGE',
  MENTION = 'MENTION',
  GROUP_INVITE = 'GROUP_INVITE',
  FRIEND_REQUEST = 'FRIEND_REQUEST',
  FRIEND_REQUEST_ACCEPTED = 'FRIEND_REQUEST_ACCEPTED',
  FRIEND_REQUEST_REJECTED = 'FRIEND_REQUEST_REJECTED',
  OTHER = 'OTHER',
}

export interface NotificationResponse {
  notificationId: string;
  userId: string;
  title?: string;
  message?: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface CreateNotificationRequest {
  userId?: string;
  title?: string;
  message?: string;
  type?: NotificationType;
}

export interface UpdateNotificationRequest {
  title?: string;
  message?: string;
  type?: NotificationType;
  isRead?: boolean;
}