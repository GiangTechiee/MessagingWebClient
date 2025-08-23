import { apiClient } from '@/lib/api-client';
import { 
  FriendRequestResponse, 
  CreateFriendRequest, 
  RespondFriendRequest, 
  RequestStatus 
} from '@/types/friend-request';

export const friendRequestApi = {
  async sendFriendRequest(
    receiverId: string
  ): Promise<FriendRequestResponse> {
    const response = await apiClient.post<FriendRequestResponse, CreateFriendRequest>(
      '/friend-requests/send',
      { receiverId }
    );
    return response.data;
  },

  async respondFriendRequest(
    friendRequestId: string,
    status: RequestStatus.APPROVED | RequestStatus.REJECTED
  ): Promise<FriendRequestResponse> {
    const response = await apiClient.post<FriendRequestResponse, RespondFriendRequest>(
      '/friend-requests/respond',
      { friendRequestId, status }
    );
    return response.data;
  },

  async getFriendRequests(): Promise<FriendRequestResponse[]> {
    const response = await apiClient.get<FriendRequestResponse[]>('/friend-requests');
    return response.data;
  },
};