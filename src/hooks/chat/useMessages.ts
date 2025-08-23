import { useState, useCallback, useMemo } from 'react';
import { messageApi } from '@/services/api/messageApi';
import { MessageResponseDto, AttachmentResponseDto } from '@/types/message';
import { Message } from '@/components/chat/MessageItem';

interface UseMessagesProps {
  conversationId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentUser: any;
}

export const useMessages = ({ conversationId, currentUser }: UseMessagesProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const messageCache = useMemo(() => new Map<string, Message[]>(), []);

  const transformMessage = useCallback(
    (msg: MessageResponseDto): Message => ({
      id: msg.messageId,
      content: msg.content || "",
      senderId: msg.senderId,
      senderName: msg.senderUsername,
      senderAvatar: msg.senderAvatar,
      timestamp: new Date(msg.createdAt),
      isCurrentUser: currentUser ? msg.senderId === currentUser.userId : false,
      isDeleted: msg.isDeleted,
      attachments: msg.attachments?.map((att: AttachmentResponseDto) => ({
        attachmentId: att.attachmentId,
        fileName: att.fileName,
        fileUrl: att.fileUrl,
        fileType: att.fileType,
        thumbnailUrl: att.thumbnailUrl,
        size: att.size || 0,
        createdAt: att.createdAt,
      })) || [],
      replyToMessage: msg.replyToMessageId
        ? {
            id: msg.replyToMessageId,
            senderName: msg.replyToUsername || "Không xác định",
            content: msg.replyToContent || "",
            isDeleted: false,
          }
        : null,
    }),
    [currentUser]
  );

  const fetchMessages = useCallback(
    async (reset = false) => {
      if (!conversationId || !currentUser) return;

      const currentOffset = reset ? 0 : offset;

      try {
        if (reset) {
          setLoading(true);
        }

        const cacheKey = `${conversationId}-${currentOffset}`;
        if (messageCache.has(cacheKey)) {
          const cachedMessages = messageCache.get(cacheKey)!;
          if (reset) {
            setMessages(cachedMessages);
            setOffset(20);
          } else {
            setMessages((prev) => {
              const combined = [...cachedMessages, ...prev];
              return combined
                .filter(
                  (msg, index, arr) =>
                    arr.findIndex((m) => m.id === msg.id) === index
                )
                .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
            });
            setOffset((prev) => prev + 20);
          }
          setHasMore(cachedMessages.length === 20);
          setLoading(false);
          return;
        }

        const fetchedMessages = await messageApi.getMessages(
          conversationId,
          20,
          currentOffset
        );

        if (!Array.isArray(fetchedMessages)) {
          console.error("Phản hồi tin nhắn không hợp lệ:", fetchedMessages);
          throw new Error("Dữ liệu tin nhắn không hợp lệ");
        }

        const transformedMessages = fetchedMessages.map(transformMessage);
        const uniqueMessages = transformedMessages
          .filter(
            (msg, index, arr) =>
              arr.findIndex((m) => m.id === msg.id) === index
          )
          .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

        messageCache.set(cacheKey, uniqueMessages);

        if (reset) {
          setMessages(uniqueMessages);
          setOffset(20);
        } else {
          setMessages((prev) => {
            const combined = [...uniqueMessages, ...prev];
            return combined
              .filter(
                (msg, index, arr) =>
                  arr.findIndex((m) => m.id === msg.id) === index
              )
              .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
          });
          setOffset((prev) => prev + 20);
        }
        setHasMore(fetchedMessages.length === 20);
      } catch (error) {
        console.error("Lỗi khi tải tin nhắn:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [conversationId, offset, transformMessage, messageCache, currentUser]
  );

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      const exists = prev.some((msg) => msg.id === message.id);
      if (exists) return prev;
      return [...prev, message];
    });
  }, []);

  const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, ...updates } : msg
      )
    );
  }, []);

  const resetMessages = useCallback(() => {
    setMessages([]);
    setOffset(0);
    setHasMore(true);
    setLoading(false);
  }, []);

  return {
    messages,
    loading,
    hasMore,
    fetchMessages,
    addMessage,
    updateMessage,
    resetMessages,
    transformMessage
  };
};