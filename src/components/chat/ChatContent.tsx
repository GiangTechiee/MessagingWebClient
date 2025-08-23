"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo, startTransition } from "react";
import dynamic from "next/dynamic";
import ChatHeader from "./ChatHeader";
import MessageItem from "./MessageItem";
import MessageInput from "./MessageInput";
import TypingIndicator from "./TypingIndicator";
import DateSeparator from "./DateSeparator";
import { ConversationResponseDto } from "@/types/conversation";
import { useCurrentUser } from "@/hooks/chat/useCurrentUser";
import { useMessages } from "@/hooks/chat/useMessages";
import { useTypingUsers } from "@/hooks/chat/useTypingUsers";
import { useSocket } from "@/hooks/chat/useSocket";
import { useMessageActions } from "@/hooks/chat/useMessageActions";

interface ParticipantResponseDto {
  userId: string;
  fullName: string;
  username?: string;
  avatar?: string;
}

interface SelectedContentData {
  conversationId: string;
  title: string;
  subtitle?: string;
  avatar?: string;
  oppositeUserId?: string;
  participants?: ParticipantResponseDto[];
}

const ChatContent: React.FC<{
  data: SelectedContentData;
  onBack?: () => void;
  isGroup?: boolean;
  onConversationUpdate?: (updatedData: SelectedContentData) => void;
}> = ({ data, onBack, isGroup: isGroupFromProps, onConversationUpdate }) => {
  // States
  const [error, setError] = useState<string | null>(null);
  const [replyNotification, setReplyNotification] = useState<string | null>(null);
  const [currentData, setCurrentData] = useState<SelectedContentData>(data);
  const [groupUpdateNotification, setGroupUpdateNotification] = useState<string | null>(null);

  // Refs
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Custom hooks
  const currentUser = useCurrentUser();
  
  const {
    messages,
    loading,
    hasMore,
    fetchMessages,
    addMessage,
    updateMessage,
    resetMessages,
    transformMessage
  } = useMessages({
    conversationId: currentData.conversationId,
    currentUser
  });

  const {
    handleTyping,
    clearTypingUsers,
    getTypingText
  } = useTypingUsers({
    participants: currentData.participants,
    currentUserId: currentUser?.userId
  });

  const {
    replyToMessage,
    sendMessage,
    sendFile,
    editMessage,
    deleteMessage,
    replyMessage,
    cancelReply
  } = useMessageActions({
    conversationId: currentData.conversationId,
    currentUser,
    transformMessage,
    onMessageCreated: (message) => {
      addMessage(message);
      if (replyToMessage) {
        setReplyNotification(`Bạn đã trả lời ${replyToMessage.senderName}`);
        setTimeout(() => setReplyNotification(null), 3000);
      }
    },
    onMessageUpdated: updateMessage,
    onError: setError
  });

  // Socket connection
  useSocket({
    conversationId: currentData.conversationId,
    currentUser,
    onNewMessage: addMessage,
    onMessageUpdated: updateMessage,
    onTyping: handleTyping,
    transformMessage
  });

  // Nhóm tin nhắn theo ngày
  const groupedMessages = useMemo(() => {
    const groups: { [key: string]: typeof messages } = {};
    
    messages.forEach((message) => {
      const dateKey = message.timestamp.toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(message);
    });

    // Sắp xếp các ngày theo thứ tự tăng dần
    const sortedDates = Object.keys(groups).sort((a, b) => 
      new Date(a).getTime() - new Date(b).getTime()
    );

    return sortedDates.map(dateKey => ({
      date: new Date(dateKey),
      messages: groups[dateKey].sort((a, b) => 
        a.timestamp.getTime() - b.timestamp.getTime()
      )
    }));
  }, [messages]);

  // Computed values
  const chatInfo = useMemo(() => {
    let isGroup = false;
    if (isGroupFromProps !== undefined) {
      isGroup = isGroupFromProps;
    } else {
      isGroup = !!(currentData.participants && currentData.participants.length > 2);
    }

    let partnerId = null;
    if (!isGroup && currentData.oppositeUserId) {
      partnerId = currentData.oppositeUserId;
    } else if (!isGroup && currentData.participants && currentData.participants.length >= 1) {
      const otherParticipant = currentData.participants.find(p => p.userId !== currentUser?.userId);
      if (otherParticipant) {
        partnerId = otherParticipant.userId;
      }
    }

    return { isGroup, partnerId };
  }, [currentData, currentUser, isGroupFromProps]);

  // Effects
  useEffect(() => {
    setCurrentData(data);
  }, [data]);

  useEffect(() => {
    if (groupUpdateNotification) {
      const timer = setTimeout(() => {
        setGroupUpdateNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [groupUpdateNotification]);

  useEffect(() => {
    if (!currentData?.conversationId || !currentUser) return;

    resetMessages();
    setError(null);
    setReplyNotification(null);
    clearTypingUsers();
    cancelReply();

    startTransition(() => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      fetchMessages(true).catch((err) => {
        setError("Không thể tải tin nhắn");
      });
    });
  }, [currentData?.conversationId, currentUser]);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages, getTypingText(chatInfo.isGroup)]);

  // Callbacks
  const scrollToMessage = useCallback((messageId: string) => {
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement && messagesContainerRef.current) {
      messageElement.scrollIntoView({ behavior: "smooth", block: "center" });
      messageElement.classList.add("bg-yellow-100");
      setTimeout(() => {
        messageElement.classList.remove("bg-yellow-100");
      }, 2000);
    }
  }, []);

  const handleGroupUpdate = useCallback((updatedConversation: ConversationResponseDto) => {
    //console.log("=== Group Update Handler ===");
    //console.log("Updated conversation:", updatedConversation);

    try {
      const updatedData: SelectedContentData = {
        ...currentData,
        title: updatedConversation.title || currentData.title,
        avatar: updatedConversation.groupAvatar || currentData.avatar,
        conversationId: currentData.conversationId,
        subtitle: currentData.subtitle,
        oppositeUserId: currentData.oppositeUserId,
        participants: currentData.participants,
      };

      setCurrentData(updatedData);
      setGroupUpdateNotification("Thông tin nhóm đã được cập nhật thành công!");
      if (onConversationUpdate) {
        onConversationUpdate(updatedData);
      }
      setError(null);
      
    } catch (error) {
      console.error("❌ Error in handleGroupUpdate:", error);
      setError("Có lỗi xảy ra khi cập nhật thông tin nhóm");
      setGroupUpdateNotification(null);
    }
  }, [currentData, onConversationUpdate]);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      fetchMessages(false).catch((err) => {
        setError("Không thể tải thêm tin nhắn");
      });
    }
  }, [loading, hasMore, fetchMessages]);

  const handleScroll = () => {
    if (!messagesContainerRef.current || !hasMore || loading) return;
    if (messagesContainerRef.current.scrollTop === 0) {
      handleLoadMore();
    }
  };

  const handleSendMessage = useCallback(
    async (messageContent: string, replyToMessageId?: string) => {
      await sendMessage(messageContent, replyToMessageId);
      cancelReply();
    },
    [sendMessage, cancelReply]
  );

  const handleAttachFile = useCallback(
    async (file: File, replyToMessageId?: string) => {
      await sendFile(file, replyToMessageId);
      cancelReply();
    },
    [sendFile, cancelReply]
  );

  const handleReplyMessage = useCallback(
    (messageId: string) => {
      replyMessage(messageId, messages);
    },
    [replyMessage, messages]
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleShareMessage = useCallback((messageId: string) => {
    //console.log("Chia sẻ tin nhắn:", messageId);
  }, []);

  // Early return if no user
  if (!currentUser) {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <p className="text-gray-500">Vui lòng đăng nhập để sử dụng trò chuyện</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Error Notification */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mx-4 mt-4 flex-shrink-0">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 text-red-800 hover:text-red-900"
            aria-label="Đóng thông báo lỗi"
          >
            ✕
          </button>
        </div>
      )}

      {/* Reply Notification */}
      {replyNotification && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md mx-4 mt-4 flex-shrink-0">
          {replyNotification}
          <button
            onClick={() => setReplyNotification(null)}
            className="ml-2 text-green-800 hover:text-green-900"
            aria-label="Đóng thông báo trả lời"
          >
            ✕
          </button>
        </div>
      )}

      {/* Group Update Notification */}
      {groupUpdateNotification && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md mx-4 mt-4 flex-shrink-0">
          <div className="flex">
            <div className="flex-1">{groupUpdateNotification}</div>
            <button
              onClick={() => setGroupUpdateNotification(null)}
              className="ml-2 text-blue-800 hover:text-blue-900"
              aria-label="Đóng thông báo cập nhật nhóm"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Chat Header */}
      <div className="flex-shrink-0">
        <ChatHeader
          title={currentData.title}
          subtitle={currentData.subtitle}
          avatar={currentData.avatar}
          userId={chatInfo.partnerId}
          conversationId={currentData.conversationId}
          isGroup={chatInfo.isGroup}
          onBack={onBack}
          onGroupUpdate={handleGroupUpdate}
        />
      </div>

      {/* Messages Container */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-2 sm:p-4 bg-gray-50 min-h-0"
        onScroll={handleScroll}
      >
        {/* Load More Button */}
        {hasMore && (
          <div className="text-center py-2 mb-4">
            {loading ? (
              <div className="flex items-center justify-center">
                <span className="animate-spin mr-2">⏳</span>
                <span className="text-sm text-gray-500">Đang tải thêm...</span>
              </div>
            ) : (
              <button
                onClick={handleLoadMore}
                className="text-sm text-blue-500 hover:text-blue-700 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 hover:shadow-md transition-all"
              >
                Tải thêm tin nhắn cũ
              </button>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && messages.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <span className="animate-spin mr-2">⏳</span>
            <span className="text-gray-600">Đang tải tin nhắn...</span>
          </div>
        ) : messages.length === 0 ? (
          /* Empty State */
          <div className="flex justify-center items-center h-full text-center">
            <div>
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-gray-500">Chưa có tin nhắn nào</p>
              <p className="text-sm text-gray-400 mt-1">
                Hãy bắt đầu cuộc trò chuyện!
              </p>
            </div>
          </div>
        ) : (
          /* Messages List with Date Separators */
          <>
            {groupedMessages.map((group) => (
              <React.Fragment key={group.date.toDateString()}>
                <DateSeparator date={group.date} />
                {group.messages.map((message) => (
                  <MessageItem
                    key={`${message.id}-${message.timestamp.getTime()}`}
                    message={message}
                    onEdit={editMessage}
                    onDelete={deleteMessage}
                    onReply={handleReplyMessage}
                    onShare={handleShareMessage}
                    onReplyClick={scrollToMessage}
                  />
                ))}
              </React.Fragment>
            ))}
            
            {/* Typing Indicator - Hiển thị ngay trong danh sách tin nhắn */}
            <TypingIndicator 
              typingText={getTypingText(chatInfo.isGroup)} 
            />
          </>
        )}
      </div>

      {/* Message Input */}
      <div className="flex-shrink-0 pb-15 md:pb-0">
        <MessageInput
          onSendMessage={handleSendMessage}
          onAttachFile={handleAttachFile}
          disabled={loading}
          replyToMessage={replyToMessage}
          onCancelReply={cancelReply}
          conversationId={currentData.conversationId}
        />
      </div>
    </div>
  );
};

export default dynamic(() => Promise.resolve(ChatContent), {
  loading: () => (
    <div className="h-full flex flex-col animate-pulse">
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="h-6 bg-gray-200 rounded w-1/4"></div>
      </div>
      <div className="flex-1 p-4 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-start space-x-2">
            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
});