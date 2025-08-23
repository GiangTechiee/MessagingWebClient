"use client";

import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { ConversationResponseDto } from "@/types/conversation";
import ConversationItem from "./ConversationItem";
import { socketService } from "@/services/socket/socketService";
import { ChatEvent } from "@/types/socket";

interface ConversationListProps {
  conversations: ConversationResponseDto[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  section: string;
  onConversationClick: (conversation: ConversationResponseDto) => void;
  onLoadMore: () => void;
  activeItemId: string | null;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  loading,
  loadingMore,
  hasMore,
  section,
  onConversationClick,
  onLoadMore,
  activeItemId,
}) => {
  const [userStatuses, setUserStatuses] = useState<{ [userId: string]: { isOnline: boolean; isActive: boolean } }>({});

  useEffect(() => {
    socketService.connect();
    socketService.onChatEvent((event: ChatEvent) => {
      if (event.type === "userStatus") {
        const { userId, isOnline, isActive } = event.data;
        setUserStatuses((prev) => ({ ...prev, [userId]: { isOnline, isActive } }));
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, []);

  return (
    <div className="space-y-2">
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="animate-spin" size={24} />
          <span className="ml-2">Đang tải...</span>
        </div>
      ) : (
        <>
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.conversationId}
              conversation={conversation}
              onClick={onConversationClick}
              isActive={activeItemId === conversation.conversationId}
              isOnline={
                conversation.type === "DIRECT"
                  ? userStatuses[conversation.oppositeUser?.userId || ""]?.isActive
                  : undefined
              }
            />
          ))}
          {conversations.length === 0 && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                Không có {section === "chat" ? "cuộc trò chuyện" : "nhóm"} nào
              </p>
            </div>
          )}
          {hasMore && conversations.length > 0 && (
            <div className="pt-4">
              <button
                onClick={onLoadMore}
                disabled={loadingMore}
                className="w-full p-3 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={16} />
                    Đang tải...
                  </>
                ) : (
                  "Xem thêm"
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ConversationList;