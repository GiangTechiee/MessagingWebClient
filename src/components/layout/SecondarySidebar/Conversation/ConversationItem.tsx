import React from "react";
import { ConversationResponseDto, ConversationType } from "@/types/conversation";

interface ConversationItemProps {
  conversation: ConversationResponseDto;
  onClick: (conversation: ConversationResponseDto) => void;
  isActive: boolean;
  isOnline?: boolean;
}

const ConversationItem: React.FC<ConversationItemProps> = ({ conversation, onClick, isActive, isOnline }) => {
  const isDirectChat = conversation.type === ConversationType.DIRECT;
  const avatar = isDirectChat
    ? conversation.oppositeUser?.avatar || '/avatars/default-avatar.jpg'
    : conversation.groupAvatar || '/avatars/default-group-avatar.jpg';
  const displayName = isDirectChat
    ? conversation.oppositeUser?.fullName || 'Unknown User'
    : conversation.title || 'Untitled Group';
  const subtitle = isDirectChat
    ? conversation.oppositeUser?.username || ''
    : `${conversation.isPublic ? 'Public' : 'Private'} group`;

  const formatTimeAgo = (date?: Date | string): string => {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInMs = now.getTime() - dateObj.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours >= 24) return '';
    if (diffInHours >= 1) return `${Math.floor(diffInHours)}h`;
    const diffInMinutes = diffInMs / (1000 * 60);
    if (diffInMinutes >= 1) return `${Math.floor(diffInMinutes)}m`;
    return 'now';
  };

  const timeAgo = formatTimeAgo(conversation.lastMessageAt);

  return (
    <div
      className={`p-3 rounded-lg cursor-pointer transition-colors ${
        isActive ? "bg-[#C85A3F] text-white" : "hover:bg-gray-100"
      }`}
      onClick={() => onClick(conversation)}
    >
      <div className="flex items-center space-x-3">
        <div className="relative w-10 h-10">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center overflow-hidden ${isActive ? "bg-white text-[#C85A3F]" : "bg-gray-300"}`}>
            <img
              src={avatar}
              alt={displayName}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = isDirectChat ? '/avatars/default-avatar.jpg' : '/avatars/default-group-avatar.jpg';
              }}
            />
          </div>
          {isDirectChat && (
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full z-10 ${
                isOnline ? "bg-green-500" : "bg-gray-400"
              }`}
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-gray-900"}`}>
              {displayName}
            </h4>
            {timeAgo && (
              <span className={`text-xs ml-2 flex-shrink-0 ${isActive ? "text-white" : "text-gray-500"}`}>
                {timeAgo}
              </span>
            )}
          </div>
          <p className={`text-sm truncate ${isActive ? "text-white" : "text-gray-500"}`}>
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConversationItem;