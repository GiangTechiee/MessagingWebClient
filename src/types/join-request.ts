export enum RequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface CreateJoinRequestDto {
  conversationId: string;
}

export interface RespondJoinRequestDto {
  joinRequestId: string;
  status: RequestStatus;
}

export interface JoinRequestResponseDto {
  joinRequestId: string;
  conversationId: string;
  userId: string;
  status: RequestStatus;
  requestedAt: string;
  respondedAt?: string | null;
  respondedById?: string | null;
  // Thêm thông tin bổ sung từ backend
  user?: {
    username: string;
    fullName: string;
    avatar?: string | null;
  };
  conversation?: {
    title?: string | null;
    groupAvatar?: string | null;
  };
}