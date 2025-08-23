import {
  ConversationResponseDto,
  ConversationType,
} from "@/types/conversation";
import { IResponse } from "@/types/api";
import { apiClient } from "@/lib/api-client";

export interface CreateConversationPayload {
  title?: string;
  type: ConversationType;
  isPublic: boolean;
  participantIds: string[];
}

export interface UpdateConversationPayload {
  title?: string;
  isPublic?: boolean;
}

export const conversationApi = {
  async getConversations(
    page: number = 1,
    limit: number = 20,
    type?: ConversationType
  ): Promise<ConversationResponseDto[]> {
    try {
      const response: IResponse<ConversationResponseDto[]> =
        await apiClient.get(
          `/conversations?page=${page}&limit=${limit}${
            type ? `&type=${type}` : ""
          }`
        );

      return response.data.map((conversation) => ({
        ...conversation,
        createdAt: new Date(conversation.createdAt),
        updatedAt: new Date(conversation.updatedAt),
        lastMessageAt: conversation.lastMessageAt
          ? new Date(conversation.lastMessageAt)
          : undefined,
      }));
    } catch (error) {
      console.error("Error fetching conversations:", error);
      throw error;
    }
  },

  async getConversationById(
    conversationId: string
  ): Promise<ConversationResponseDto> {
    try {
      const response: IResponse<ConversationResponseDto> = await apiClient.get(
        `/conversations/${conversationId}`
      );

      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        lastMessageAt: response.data.lastMessageAt
          ? new Date(response.data.lastMessageAt)
          : undefined,
      };
    } catch (error) {
      console.error(`Error fetching conversation ${conversationId}:`, error);
      throw error;
    }
  },

  async createConversation(
    payload: CreateConversationPayload,
    groupAvatar?: File
  ): Promise<ConversationResponseDto> {
    try {
      const formData = new FormData();
      formData.append("title", payload.title || "");
      formData.append("type", payload.type);
      formData.append("isPublic", payload.isPublic.toString());
      payload.participantIds.forEach((id) => {
        formData.append("participantIds[]", id);
      });
      if (groupAvatar) {
        formData.append("groupAvatar", groupAvatar);
      }

      // Sử dụng method post có sẵn với FormData, không set Content-Type
      const response: IResponse<ConversationResponseDto> = await apiClient.post(
        "/conversations",
        formData,
        {} // Không set Content-Type header, để browser tự động set
      );

      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        lastMessageAt: response.data.lastMessageAt
          ? new Date(response.data.lastMessageAt)
          : undefined,
      };
    } catch (error) {
      console.error("Error creating conversation:", error);
      throw error;
    }
  },

  async updateConversation(
    conversationId: string,
    payload: UpdateConversationPayload,
    groupAvatar?: File
  ): Promise<ConversationResponseDto> {
    try {
      const formData = new FormData();
      if (payload.title) {
        formData.append("title", payload.title);
      }
      if (payload.isPublic !== undefined) {
        formData.append("isPublic", payload.isPublic.toString());
      }
      if (groupAvatar) {
        formData.append("groupAvatar", groupAvatar);
      }

      // Sử dụng method patch có sẵn với FormData, không set Content-Type
      const response: IResponse<ConversationResponseDto> =
        await apiClient.patch(`/conversations/${conversationId}`, formData, {});

      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        lastMessageAt: response.data.lastMessageAt
          ? new Date(response.data.lastMessageAt)
          : undefined,
      };
    } catch (error) {
      console.error(`Error updating conversation ${conversationId}:`, error);
      throw error;
    }
  },
};