import React, { useState } from "react";
import { User, UserPlus, MessageSquare } from "lucide-react";
import { UserResponseDto } from "@/types/user";
import { friendRequestApi } from "@/services/api/friendRequestApi";
import { conversationApi } from "@/services/api/conversationApi";
import { ConversationType } from "@/types/conversation";

interface UserCardProps {
  user: UserResponseDto;
  className?: string;
}

const UserCard: React.FC<UserCardProps> = ({ 
  user, 
  className = ""
}) => {
  const [isLoadingFriend, setIsLoadingFriend] = useState(false);
  const [isRequestSent, setIsRequestSent] = useState(false);
  const [isLoadingMessage, setIsLoadingMessage] = useState(false);

  const handleAddFriend = async () => {
    if (isLoadingFriend || isRequestSent) return;

    try {
      setIsLoadingFriend(true);
      await friendRequestApi.sendFriendRequest(user.userId);
      setIsRequestSent(true);
    } catch (error) {
      console.error("Failed to send friend request:", error);
    } finally {
      setIsLoadingFriend(false);
    }
  };

  const handleMessage = async () => {
    if (isLoadingMessage) return;

    try {
      setIsLoadingMessage(true);
      const payload = {
        title: `Chat với ${user.fullname || user.username}`,
        type: ConversationType.DIRECT,
        isPublic: false,
        participantIds: [user.userId],
      };

      const conversation = await conversationApi.createConversation(payload);
      window.location.href = `/chat/${conversation.conversationId}`;
    } catch (error) {
      console.error("Failed to create conversation:", error);
    } finally {
      setIsLoadingMessage(false);
    }
  };

  return (
    <div className={`flex items-center justify-between py-3 px-4 mb-3 bg-white hover:bg-gray-50 transition-colors w-full rounded-md shadow-sm ${className}`}>
      <div className="flex items-center space-x-3 min-w-0 flex-1">
        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
          {user.avatar ? (
            <img 
              src={user.avatar} 
              alt={user.fullname || user.username}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <User size={20} className="text-gray-600" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-gray-900 truncate text-sm">
            {user.fullname || user.username}
          </h3>
          <p className="text-xs text-gray-600 truncate">@{user.username}</p>
        </div>
      </div>
      <div className="flex items-center space-x-2 flex-shrink-0">
        <button
          onClick={handleMessage}
          disabled={isLoadingMessage}
          className={`px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center space-x-1 text-xs ${
            isLoadingMessage ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoadingMessage ? (
            <div className="animate-spin w-3 h-3 border-2 border-gray-600 border-t-transparent rounded-full"></div>
          ) : (
            <MessageSquare size={12} />
          )}
          <span>Nhắn tin</span>
        </button>
        <button
          onClick={handleAddFriend}
          disabled={isLoadingFriend || isRequestSent}
          className={`px-3 py-1 bg-[#C85A3F] text-white rounded-md hover:bg-[#A84630] transition-colors flex items-center space-x-1 text-xs ${
            (isLoadingFriend || isRequestSent) ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoadingFriend ? (
            <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full"></div>
          ) : (
            <UserPlus size={12} />
          )}
          <span>{isRequestSent ? "Đã gửi" : "Kết bạn"}</span>
        </button>
      </div>
    </div>
  );
};

export default UserCard;