"use client";

import React, { useState } from "react";
import { conversationApi } from "@/services/api/conversationApi";
import { ConversationType } from "@/types/conversation";
import UserSelectionModal from "./UserSelectionModal";
import SelectedUsersList from "./SelectedUsersList";
import GroupAvatarPicker from "./GroupAvatarPicker";

interface CreateGroupFormProps {
  onBack?: () => void;
  className?: string;
}

const CreateGroupForm: React.FC<CreateGroupFormProps> = ({
  onBack,
  className = "",
}) => {
  const [formData, setFormData] = useState({
    title: "",
    isPublic: true,
  });
  const [groupAvatar, setGroupAvatar] = useState<File | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<
    { userId: string; fullName: string; avatar: string | null }[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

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
      if (selectedUsers.length < 2) {
        throw new Error("Nhóm phải có ít nhất 2 thành viên khác ngoài bạn.");
      }

      const payload = {
        title: formData.title,
        type: ConversationType.GROUP,
        isPublic: formData.isPublic,
        participantIds: selectedUsers.map((user) => user.userId),
      };

      //console.log('Payload gửi đi:', payload);

      const conversation = await conversationApi.createConversation(
        payload,
        groupAvatar || undefined
      );

      // Điều hướng đến nhóm mới
      window.location.href = `/group/${conversation.conversationId}`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi tạo nhóm. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`w-full max-w-md bg-white p-6 rounded-lg shadow-sm border ${className}`}
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Tạo nhóm mới</h2>
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <GroupAvatarPicker
          onFileSelect={(file) => setGroupAvatar(file)}
          className="mb-4"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Tiêu đề nhóm
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            className="mt-1 p-2 w-full border rounded-md focus:ring-[#C85A3F] focus:border-[#C85A3F]"
            placeholder="Nhập tiêu đề nhóm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Công khai
          </label>
          <input
            type="checkbox"
            name="isPublic"
            checked={formData.isPublic}
            onChange={handleInputChange}
            className="mt-1 accent-[#C85A3F]"
          />
          <span className="ml-2 text-sm text-gray-600">
            Nhóm công khai (mọi người có thể tìm thấy)
          </span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Thành viên
          </label>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-1 px-4 py-2 bg-[#C85A3F] text-white rounded-md hover:bg-[#A84630]"
          >
            Chọn thành viên
          </button>
          <SelectedUsersList users={selectedUsers} />
        </div>

        <div className="flex space-x-2">
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 bg-[#C85A3F] text-white rounded-md ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#A84630]"
            }`}
          >
            {loading ? "Đang tạo..." : "Tạo nhóm"}
          </button>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 border rounded-md hover:bg-gray-100"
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
      />
    </div>
  );
};

export default CreateGroupForm;
