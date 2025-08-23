import React, { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";
import UserInfoModal from "./UserInfoModal";
import GroupInfoModal from "./GroupInfoModal";
import JoinGroupModal from "../join-request/JoinGroupModal";
import { ConversationResponseDto } from "@/types/conversation";

interface ChatHeaderProps {
  title: string;
  subtitle?: string;
  avatar?: string;
  userId?: string | null;
  conversationId?: string;
  isGroup?: boolean;
  onBack?: () => void;
  onGroupUpdate?: (updatedConversation: ConversationResponseDto) => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  title,
  subtitle,
  avatar,
  userId,
  conversationId,
  isGroup,
  onBack,
  onGroupUpdate,
}) => {
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isJoinGroupModalOpen, setIsJoinGroupModalOpen] = useState(false);

  const handleOpenInfoModal = (e: React.MouseEvent) => {
    e.preventDefault();
    //console.log("=== ChatHeader Click Debug ===");
    //console.log("userId:", userId);
    //console.log("conversationId:", conversationId);
    //console.log("isGroup:", isGroup);
    
    if (isGroup && conversationId) {
      //console.log("✅ Opening group modal");
      setIsGroupModalOpen(true);
    } else if (!isGroup && userId) {
      //console.log("✅ Opening user modal");
      setIsUserModalOpen(true);
    } else {
      //console.log("❌ Cannot open modal");
      // console.log("Reason:", 
      //   isGroup 
      //     ? (conversationId ? "Unknown error" : "No conversationId") 
      //     : (userId ? "Unknown error" : "No userId")
      // );
    }
  };

  const handleOpenJoinGroupModal = () => {
    if (isGroup && conversationId) {
      setIsJoinGroupModalOpen(true);
    }
  };

  const canClick = (isGroup && !!conversationId) || (!isGroup && !!userId);

  return (
    <>
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Quay lại"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          
          <div
            onClick={canClick ? handleOpenInfoModal : undefined}
            className={`w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden transition-all ${
              canClick 
                ? 'cursor-pointer hover:opacity-80 hover:ring-2 hover:ring-blue-500' 
                : 'cursor-default'
            }`}
          >
            {avatar ? (
              <img
                src={avatar}
                alt={title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span className="text-sm font-medium">{title.charAt(0).toUpperCase()}</span>
            )}
          </div>
          
          <div
            onClick={canClick ? handleOpenInfoModal : undefined}
            className={canClick 
              ? 'cursor-pointer hover:opacity-80 transition-opacity' 
              : 'cursor-default'
            }
          >
            <h3 className="font-medium text-gray-900 text-sm md:text-base">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs md:text-sm text-gray-500">{subtitle}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {isGroup && conversationId && (
            <button
              onClick={handleOpenJoinGroupModal}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Thêm người"
            >
              <UserPlus size={20} className="text-gray-600" />
            </button>
          )}
        </div>
      </div>
      
      {userId && !isGroup && (
        <UserInfoModal
          userId={userId}
          isOpen={isUserModalOpen}
          onClose={() => setIsUserModalOpen(false)}
        />
      )}
      
      {conversationId && isGroup && (
        <>
          <GroupInfoModal
            conversationId={conversationId}
            isOpen={isGroupModalOpen}
            onClose={() => setIsGroupModalOpen(false)}
            onUpdate={onGroupUpdate}
          />
          <JoinGroupModal
            conversationId={conversationId}
            isOpen={isJoinGroupModalOpen}
            onClose={() => setIsJoinGroupModalOpen(false)}
          />
        </>
      )}
    </>
  );
};

export default ChatHeader;