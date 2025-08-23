export enum RequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface CreateFriendRequest {
  receiverId: string;
}

export interface RespondFriendRequest {
  friendRequestId: string;
  status: RequestStatus.APPROVED | RequestStatus.REJECTED;
}

export interface FriendRequestResponse {
  friendRequestId: number;
  senderId: string;
  receiverId: string;
  status: RequestStatus;
  requestedAt: string; 
  respondedAt?: string;
  sender?: {
    userId: string;
    username: string;
    fullName: string;
    avatar?: string;
  };
  receiver?: {
    userId: string;
    username: string;
    fullName: string;
    avatar?: string;
  };
}