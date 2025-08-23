import { useCallback, useState } from 'react';
import { messageApi } from '@/services/api/messageApi';
import { Message } from '@/components/chat/MessageItem';

interface UseMessageActionsProps {
  conversationId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentUser: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transformMessage: (msg: any) => Message;
  onMessageCreated: (message: Message) => void;
  onMessageUpdated: (messageId: string, updates: Partial<Message>) => void;
  onError: (error: string) => void;
}

export const useMessageActions = ({
  conversationId,
  currentUser,
  transformMessage,
  onMessageCreated,
  onMessageUpdated,
  onError
}: UseMessageActionsProps) => {
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);

  const sendMessage = useCallback(
    async (messageContent: string, replyToMessageId?: string) => {
      if (!conversationId || !messageContent.trim() || !currentUser) return;

      try {
        const newMessage = await messageApi.createMessage({
          conversationId,
          content: messageContent.trim(),
          replyToMessageId,
        });

        const transformedMessage = transformMessage(newMessage);
        onMessageCreated(transformedMessage);
      } catch (error) {
        console.error("Lỗi khi gửi tin nhắn:", error);
        onError("Không thể gửi tin nhắn");
      }
    },
    [conversationId, currentUser, transformMessage, onMessageCreated, onError]
  );

  const sendFile = useCallback(
    async (file: File, replyToMessageId?: string) => {
      if (!conversationId || !currentUser) return;

      try {
        const newMessage = await messageApi.createMessageWithFiles(
          conversationId,
          undefined,
          [file],
          replyToMessageId
        );

        const transformedMessage = transformMessage(newMessage);
        onMessageCreated(transformedMessage);
      } catch (error) {
        console.error("Lỗi khi gửi tệp:", error);
        onError("Không thể gửi tệp");
      }
    },
    [conversationId, currentUser, transformMessage, onMessageCreated, onError]
  );

  const editMessage = useCallback(
    async (messageId: string) => {
      try {
        const newContent = prompt("Nhập nội dung mới:");
        if (!newContent?.trim()) return;

        const updatedMessage = await messageApi.updateMessage(messageId, {
          content: newContent.trim(),
        });

        onMessageUpdated(messageId, { content: updatedMessage.content || "" });
      } catch (error) {
        console.error("Lỗi khi sửa tin nhắn:", error);
        onError("Không thể sửa tin nhắn");
      }
    },
    [onMessageUpdated, onError]
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      try {
        await messageApi.updateMessage(messageId, {
          isDeleted: true,
        });

        onMessageUpdated(messageId, { content: "Đã xóa", isDeleted: true });
      } catch (error) {
        console.error("Lỗi khi xóa tin nhắn:", error);
        onError("Không thể xóa tin nhắn");
      }
    },
    [onMessageUpdated, onError]
  );

  const replyMessage = useCallback(
    (messageId: string, messages: Message[]) => {
      const messageToReply = messages.find((m) => m.id === messageId);
      if (messageToReply) {
        setReplyToMessage(messageToReply);
      }
    },
    []
  );

  const cancelReply = useCallback(() => {
    setReplyToMessage(null);
  }, []);

  return {
    replyToMessage,
    sendMessage,
    sendFile,
    editMessage,
    deleteMessage,
    replyMessage,
    cancelReply
  };
};