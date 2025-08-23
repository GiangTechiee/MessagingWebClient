import { useState, useCallback } from 'react';

interface ParticipantResponseDto {
  userId: string;
  fullName: string;
  username?: string;
  avatar?: string;
}

interface UseTypingUsersProps {
  participants?: ParticipantResponseDto[];
  currentUserId?: string;
}

export const useTypingUsers = ({ participants, currentUserId }: UseTypingUsersProps) => {
  const [typingUsers, setTypingUsers] = useState<Map<string, string>>(new Map());

  const handleTyping = useCallback((userId: string, isTyping: boolean) => {
    // QUAN TRỌNG: Không hiển thị trạng thái typing của chính mình
    if (userId === currentUserId) return;

    setTypingUsers((prev) => {
      const newMap = new Map(prev);
      if (isTyping) {
        // Tìm thông tin user từ participants
        const user = participants?.find(p => p.userId === userId);
        const displayName = user?.username || "Người dùng";
        newMap.set(userId, displayName);
      } else {
        newMap.delete(userId);
      }
      return newMap;
    });
  }, [participants, currentUserId]);

  const clearTypingUsers = useCallback(() => {
    setTypingUsers(new Map());
  }, []);

  const getTypingText = useCallback((isGroup: boolean) => {
    if (typingUsers.size === 0) return null;
    
    const names = Array.from(typingUsers.values());
    if (isGroup) {
      if (names.length === 1) {
        return `${names[0]} đang nhập...`;
      } else if (names.length === 2) {
        return `${names[0]} và ${names[1]} đang nhập...`;
      } else {
        return `${names[0]} và ${names.length - 1} người khác đang nhập...`;
      }
    } else {
      return `${names[0]} đang nhập...`;
    }
  }, [typingUsers]);

  return {
    typingUsers,
    handleTyping,
    clearTypingUsers,
    getTypingText
  };
};