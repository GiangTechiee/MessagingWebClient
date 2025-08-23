"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { conversationApi } from "@/services/api/conversationApi";
import { ConversationType } from "@/types/conversation";
import ChatContent from "@/components/chat/ChatContent";

interface SelectedContentData {
  title: string;
  subtitle: string;
  avatar: string;
  conversationId: string;
  oppositeUserId?: string;
  participants?: ParticipantResponseDto[];
}

// ✅ Thêm type definition
interface ParticipantResponseDto {
  userId: string;
  fullName: string;
  username?: string;
  avatar?: string;
}

// Simple Loading Component (same as chat)
const LoadingSkeleton = () => (
  <div className="flex flex-col h-full">
    <div className="flex items-center p-4 border-b border-gray-200">
      <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse mr-3"></div>
      <div className="flex-1">
        <div className="w-32 h-4 bg-gray-300 rounded animate-pulse mb-2"></div>
        <div className="w-20 h-3 bg-gray-300 rounded animate-pulse"></div>
      </div>
    </div>
    <div className="flex-1 p-4 space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
          <div className={`max-w-xs p-3 rounded-lg animate-pulse ${
            i % 2 === 0 ? 'bg-gray-300' : 'bg-blue-300'
          }`}>
            <div className="w-24 h-4 bg-gray-400 rounded mb-1"></div>
            <div className="w-16 h-3 bg-gray-400 rounded"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function GroupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.conversationId as string;
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversationData, setConversationData] = useState<SelectedContentData | null>(null);

  useEffect(() => {
    if (!conversationId) return;

    const fetchConversation = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("🔄 Fetching group:", conversationId);
        const conversation = await conversationApi.getConversationById(conversationId);
        
        // Verify it's a group conversation
        if (conversation.type !== ConversationType.GROUP) {
          setError("Đây không phải là cuộc trò chuyện nhóm");
          return;
        }
        
        // ✅ Đối với group, không có oppositeUserId (nên modal không mở được - đúng như mong muốn)
        const data: SelectedContentData = {
          title: conversation.title || "Untitled Group",
          subtitle: `${conversation.isPublic ? "Public" : "Private"} group`,
          avatar: conversation.groupAvatar || "",
          conversationId: conversation.conversationId,
          // ✅ Group không có oppositeUserId (modal sẽ không mở - đúng)
          oppositeUserId: undefined,
          // ✅ Group có thể có nhiều participants (nếu API trả về)
          participants: [] // TODO: Lấy từ API nếu có
        };
        
        setConversationData(data);
        console.log("✅ Group loaded:", data);
      } catch (error) {
        console.error("❌ Error fetching group:", error);
        setError("Không thể tải nhóm");
      } finally {
        setLoading(false);
      }
    };

    fetchConversation();
  }, [conversationId]);

  const handleBack = () => {
    router.push("/group");
  };

  // Loading state
  if (loading) {
    return <LoadingSkeleton />;
  }

  // Error state
  if (error || !conversationData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Nhóm không tồn tại"}</p>
          <button 
            onClick={handleBack}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <ChatContent 
      data={conversationData}
      onBack={handleBack}
      isGroup={true}
    />
  );
}