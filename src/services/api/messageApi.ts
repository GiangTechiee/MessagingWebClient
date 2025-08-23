import { apiClient } from '@/lib/api-client';
import { 
  CreateMessageDto, 
  MessageResponseDto, 
  UpdateMessageDto 
} from '@/types/message';

export const messageApi = {
  async getMessages(
    conversationId: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<MessageResponseDto[]> {
    try {
      // Fetch API sử dụng query string, không phải params object
      const response = await apiClient.get<MessageResponseDto[]>(
        `/messages/conversation/${conversationId}?limit=${limit}&offset=${offset}`
      );
      
      // API client đã trả về response.data, không cần unwrap thêm
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error(`Error fetching messages for conversation ${conversationId}:`, error);
      return [];
    }
  },

  async createMessage(dto: CreateMessageDto): Promise<MessageResponseDto> {
    try {
      const response = await apiClient.post<MessageResponseDto>(
        '/messages',
        dto
      );
      return response.data;
    } catch (error) {
      console.error('Error creating message:', error);
      throw error;
    }
  },

  async createMessageWithFiles(
    conversationId: string,
    content?: string,
    files?: File[],
    replyToMessageId?: string,
  ): Promise<MessageResponseDto> {
    try {
      const formData = new FormData();
      formData.append('conversationId', conversationId);
      
      if (content?.trim()) {
        formData.append('content', content.trim());
      }
      
      if (replyToMessageId) {
        formData.append('replyToMessageId', replyToMessageId);
      }
      
      if (files && files.length > 0) {
        files.forEach((file) => {
          formData.append('files', file);
        });
      }

      // Không set Content-Type header, để browser tự động set cho FormData
      const response = await apiClient.post<MessageResponseDto>(
        '/messages',
        formData,
        {} // Empty headers object
      );
      
      return response.data;
    } catch (error) {
      console.error('Error creating message with files:', error);
      throw error;
    }
  },

  async updateMessage(
    messageId: string, 
    dto: UpdateMessageDto
  ): Promise<MessageResponseDto> {
    try {
      const response = await apiClient.patch<MessageResponseDto, UpdateMessageDto>(
        `/messages/${messageId}`,
        dto
      );
      return response.data;
    } catch (error) {
      console.error('Error updating message:', error);
      throw error;
    }
  },

  // Cache-aware methods
  async getCachedMessages(
    conversationId: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<{
    messages: MessageResponseDto[];
    fromCache: boolean;
  }> {
    try {
      // Try to get from cache first if offset is 0
      if (offset === 0) {
        const cacheKey = `conversation:${conversationId}:recentMessages`;
        const cachedData = sessionStorage.getItem(cacheKey); // Sử dụng sessionStorage thay vì localStorage
        
        if (cachedData) {
          try {
            const parsed = JSON.parse(cachedData);
            const isValid = parsed.timestamp && 
              (Date.now() - parsed.timestamp < 5 * 60 * 1000); // 5 minutes cache
            
            if (isValid && Array.isArray(parsed.messages)) {
              return {
                messages: parsed.messages.slice(0, limit),
                fromCache: true
              };
            }
          } catch {
            sessionStorage.removeItem(cacheKey);
          }
        }
      }

      // Fetch from API
      const messages = await this.getMessages(conversationId, limit, offset);
      
      // Cache recent messages
      if (offset === 0 && messages.length > 0) {
        const cacheKey = `conversation:${conversationId}:recentMessages`;
        const cacheData = {
          messages: messages,
          timestamp: Date.now()
        };
        sessionStorage.setItem(cacheKey, JSON.stringify(cacheData));
      }

      return {
        messages,
        fromCache: false
      };
    } catch (error) {
      console.error('Error getting cached messages:', error);
      return {
        messages: [],
        fromCache: false
      };
    }
  },

  // Clear cache for conversation
  clearCache(conversationId: string): void {
    const cacheKey = `conversation:${conversationId}:recentMessages`;
    sessionStorage.removeItem(cacheKey);
  }
};