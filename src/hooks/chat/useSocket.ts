import { useEffect, useRef } from 'react';
import { socketService } from '@/services/socket/socketService';
import { ChatEvent, MessageEvent } from '@/types/socket';
import { Message } from '@/components/chat/MessageItem';

interface UseSocketProps {
  conversationId: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentUser: any;
  onNewMessage: (message: Message) => void;
  onMessageUpdated: (messageId: string, updates: Partial<Message>) => void;
  onTyping: (userId: string, isTyping: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transformMessage: (msg: any) => Message;
}

export const useSocket = ({
  conversationId,
  currentUser,
  onNewMessage,
  onMessageUpdated,
  onTyping,
  transformMessage
}: UseSocketProps) => {
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!conversationId || isInitializedRef.current || !currentUser) return;
    isInitializedRef.current = true;

    const timer = setTimeout(() => {
      socketService.connect();
      socketService.joinRoom(conversationId, (event) => {
        if (event.type === "roomJoined") {
          //console.log("Đã tham gia phòng:", event.data.conversationId);
        }
      });

      // Xử lý tin nhắn mới
      socketService.onMessageEvent((event: MessageEvent) => {
        if (event.newMessage && event.newMessage.senderId !== currentUser?.userId) {
          const transformedMessage = transformMessage(event.newMessage);
          onNewMessage(transformedMessage);
        }

        if (event.messageUpdated) {
          onMessageUpdated(event.messageUpdated.messageId, {
            content: event.messageUpdated.content || ""
          });
        }
      });

      // Xử lý typing và các sự kiện chat khác
      socketService.onChatEvent((event: ChatEvent) => {
        if (event.type === "typing") {
          onTyping(event.data.userId, event.data.isTyping);
        }
        if (event.type === "userStatus") {
        //   console.log(
        //     `Người dùng ${event.data.userId} đang ${
        //       event.data.isOnline ? "trực tuyến" : "ngoại tuyến"
        //     }`
        //   );
        }
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      socketService.disconnect();
      isInitializedRef.current = false;
    };
  }, [conversationId, currentUser, onNewMessage, onMessageUpdated, onTyping, transformMessage]);

  return {
    isConnected: socketService.isConnected()
  };
};