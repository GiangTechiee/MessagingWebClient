import { apiClient } from '@/lib/api-client';
import { IResponse } from '@/types/api';
import { CreateJoinRequestDto, JoinRequestResponseDto, RespondJoinRequestDto } from '@/types/join-request';
import { ParticipantResponseDto } from '@/types/participant';

// Response type cho public group join
export interface PublicGroupJoinResponse {
  message: string;
  participant: ParticipantResponseDto;
}

// Union type cho response của createJoinRequest
export type CreateJoinRequestResponse = JoinRequestResponseDto | PublicGroupJoinResponse;

export class JoinRequestApi {
  // Tạo yêu cầu tham gia nhóm (public group sẽ join luôn, private group tạo request)
  static async createJoinRequest(
    data: CreateJoinRequestDto
  ): Promise<IResponse<CreateJoinRequestResponse>> {
    return apiClient.post<CreateJoinRequestResponse, CreateJoinRequestDto>(
      '/join-requests',
      data
    );
  }

  // Lấy tất cả yêu cầu tham gia của các nhóm mà user hiện tại là admin/moderator
  static async getMyJoinRequests(): Promise<IResponse<JoinRequestResponseDto[]>> {
    return apiClient.get<JoinRequestResponseDto[]>('/join-requests/my-requests');
  }

  // Lấy danh sách yêu cầu tham gia theo conversationId cụ thể
  static async getJoinRequestsByConversation(
    conversationId: string
  ): Promise<IResponse<JoinRequestResponseDto[]>> {
    return apiClient.get<JoinRequestResponseDto[]>(`/join-requests/conversation/${conversationId}`);
  }

  // Phản hồi yêu cầu tham gia (approve/reject)
  static async respondJoinRequest(
    data: RespondJoinRequestDto
  ): Promise<IResponse<JoinRequestResponseDto>> {
    return apiClient.post<JoinRequestResponseDto, RespondJoinRequestDto>(
      '/join-requests/respond',
      data
    );
  }
}

export const joinRequestApi = JoinRequestApi;