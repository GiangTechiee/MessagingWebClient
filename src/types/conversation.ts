export enum ConversationType {
  DIRECT = 'DIRECT',
  GROUP = 'GROUP'
}

export interface OppositeUser {
  userId: string;
  username: string;
  fullName: string;
  avatar: string | null;
}

export interface ConversationResponseDto {
  conversationId: string;
  title?: string;
  type: ConversationType;
  creatorId: string;
  isPublic: boolean;
  isActive: boolean;
  groupAvatar: string;
  createdAt: Date | string; // Allow both Date and string for API response
  updatedAt: Date | string;
  lastMessageAt?: Date | string;
  oppositeUser?: OppositeUser; // Chỉ dùng cho type DIRECT
}

export interface ConversationApiParams {
  page: number;
  limit: number;
  type: ConversationType;
}