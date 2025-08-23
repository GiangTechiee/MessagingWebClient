"use client";

import React, { useState } from "react";
import { conversationApi } from "@/services/api/conversationApi";
import { ConversationType } from "@/types/conversation";
import UserSelectionModal from "../create-group/UserSelectionModal";
import SelectedUsersList from "../create-group/SelectedUsersList";

interface CreateChatFormProps {
  onBack?: () => void;
  className?: string;
}

const CreateChatForm: React.FC<CreateChatFormProps> = ({
  onBack,
  className = "",
}) => {
  const [selectedUsers, setSelectedUsers] = useState<
    { userId: string; fullName: string; avatar: string | null }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUserSelect = (
    users: { userId: string; fullName: string; avatar: string | null }[]
  ) => {
    setSelectedUsers(users);
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (selectedUsers.length !== 1) {
        throw new Error("Vui lòng chọn 1 người để bắt đầu cuộc trò chuyện.");
      }

      const payload = {
        title: `Chat với ${selectedUsers[0].fullName}`,
        type: ConversationType.DIRECT,
        isPublic: false,
        participantIds: selectedUsers.map((user) => user.userId),
      };

      const conversation = await conversationApi.createConversation(payload);

      // Điều hướng đến cuộc trò chuyện mới
      window.location.href = `/chat/${conversation.conversationId}`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.message ||
          "Có lỗi xảy ra khi tạo cuộc trò chuyện. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`w-full max-w-md bg-white p-6 rounded-lg shadow-sm border ${className}`}
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Tạo cuộc trò chuyện mới
      </h2>
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Chọn người để trò chuyện
          </label>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full px-4 py-3 bg-[#C85A3F] text-white rounded-md hover:bg-[#A84630] transition-colors"
          >
            {selectedUsers.length === 0
              ? "Chọn người dùng"
              : "Thay đổi lựa chọn"}
          </button>

          {selectedUsers.length > 0 && (
            <div className="mt-3 p-3 border rounded-md bg-gray-50">
              <p className="text-sm font-medium text-gray-700 mb-2">
                Người được chọn:
              </p>
              <SelectedUsersList users={selectedUsers} />
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <button
            type="submit"
            disabled={loading || selectedUsers.length === 0}
            className={`px-4 py-2 bg-[#C85A3F] text-white rounded-md transition-colors ${
              loading || selectedUsers.length === 0
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-[#A84630]"
            }`}
          >
            {loading ? "Đang tạo..." : "Bắt đầu trò chuyện"}
          </button>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 border rounded-md hover:bg-gray-100 transition-colors"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <UserSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleUserSelect}
        selectedUsers={selectedUsers}
        maxSelection={1} // Chỉ cho phép chọn 1 người cho direct chat
        title="Chọn người để trò chuyện"
      />
    </div>
  );
};

export default CreateChatForm;
