import React, { useState, useEffect, useRef } from "react";
import { X, Edit2, Save, Camera, Users, Lock, Unlock } from "lucide-react";
import { conversationApi } from "@/services/api/conversationApi";
import { ConversationResponseDto } from "@/types/conversation";
import { ErrorResponse } from "@/types/api";

interface GroupInfoModalProps {
  conversationId: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: (updatedConversation: ConversationResponseDto) => void;
}

const GroupInfoModal: React.FC<GroupInfoModalProps> = ({
  conversationId,
  isOpen,
  onClose,
  onUpdate,
}) => {
  const [conversation, setConversation] = useState<ConversationResponseDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Edit states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editIsPublic, setEditIsPublic] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Fetch conversation data when modal opens
  useEffect(() => {
    if (isOpen && conversationId) {
      fetchConversationData();
    }
  }, [isOpen, conversationId]);

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setConversation(null);
      setError(null);
      setSuccess(null);
      setIsEditingTitle(false);
      setSelectedAvatar(null);
      setPreviewAvatar(null);
    }
  }, [isOpen]);

  // Initialize edit states when conversation data is loaded
  useEffect(() => {
    if (conversation) {
      setEditTitle(conversation.title || "");
      setEditIsPublic(conversation.isPublic);
    }
  }, [conversation]);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const fetchConversationData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await conversationApi.getConversationById(conversationId);
      setConversation(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Error fetching conversation:", err);
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const extractErrorMessage = (error: any): string => {
    if (error?.response?.data) {
      const errorData = error.response.data as ErrorResponse;
      if (Array.isArray(errorData.message)) {
        return errorData.message.join(", ");
      }
      return errorData.message;
    }
    return error?.message || "Đã xảy ra lỗi không xác định";
  };

  const handleAvatarSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError("Kích thước file không được vượt quá 5MB");
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        setError("Vui lòng chọn file hình ảnh");
        return;
      }

      setSelectedAvatar(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!conversation) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const hasChanges = 
        editTitle !== conversation.title ||
        editIsPublic !== conversation.isPublic ||
        selectedAvatar !== null;

      if (!hasChanges) {
        setError("Không có thay đổi nào để lưu");
        return;
      }

      const updatePayload = {
        title: editTitle || undefined,
        isPublic: editIsPublic,
      };

      const updatedConversation = await conversationApi.updateConversation(
        conversationId,
        updatePayload,
        selectedAvatar || undefined
      );

      setConversation(updatedConversation);
      setIsEditingTitle(false);
      setSelectedAvatar(null);
      setPreviewAvatar(null);
      setSuccess("Cập nhật thông tin nhóm thành công!");
      
      // Call callback if provided
      onUpdate?.(updatedConversation);
      
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("Error updating conversation:", err);
      const errorMessage = extractErrorMessage(err);
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      <div 
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Users className="mr-2" size={24} />
            Thông tin nhóm
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <div className="flex">
                <div className="flex-1">{error}</div>
                <button
                  onClick={() => setError(null)}
                  className="ml-2 text-red-800 hover:text-red-900"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              <div className="flex">
                <div className="flex-1">{success}</div>
                <button
                  onClick={() => setSuccess(null)}
                  className="ml-2 text-green-800 hover:text-green-900"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin mr-3">⏳</div>
              <span className="text-gray-600">Đang tải thông tin...</span>
            </div>
          ) : conversation ? (
            <>
              {/* Avatar Section */}
              <div className="text-center">
                <div className="relative inline-block mb-4">
                  <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                    {previewAvatar || conversation.groupAvatar ? (
                      <img
                        src={previewAvatar || conversation.groupAvatar}
                        alt="Group Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-medium text-gray-600">
                        {conversation.title?.charAt(0).toUpperCase() || "G"}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-2 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full shadow-lg transition-colors"
                  >
                    <Camera size={16} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarSelect}
                    className="hidden"
                  />
                </div>
                {selectedAvatar && (
                  <p className="text-sm text-gray-500">
                    Đã chọn: {selectedAvatar.name}
                  </p>
                )}
              </div>

              {/* Title Section */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Tên nhóm
                </label>
                {isEditingTitle ? (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Nhập tên nhóm"
                      maxLength={50}
                    />
                    <button
                      onClick={() => setIsEditingTitle(false)}
                      className="px-3 py-2 text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-900">
                      {conversation.title || "Chưa đặt tên"}
                    </span>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="text-blue-500 hover:text-blue-700 transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Privacy Section */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Quyền riêng tư
                </label>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    {editIsPublic ? (
                      <Unlock className="mr-2 text-green-500" size={20} />
                    ) : (
                      <Lock className="mr-2 text-gray-500" size={20} />
                    )}
                    <span className="text-gray-900">
                      {editIsPublic ? "Công khai" : "Riêng tư"}
                    </span>
                  </div>
                  <button
                    onClick={() => setEditIsPublic(!editIsPublic)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      editIsPublic ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        editIsPublic ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  {editIsPublic 
                    ? "Mọi người có thể tìm và tham gia nhóm này"
                    : "Chỉ những người được mời mới có thể tham gia"
                  }
                </p>
              </div>

              {/* Metadata */}
              <div className="space-y-3 pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500 space-y-1">
                  <p>ID: {conversation.conversationId}</p>
                  <p>
                    Tạo: {new Date(conversation.createdAt).toLocaleString('vi-VN')}
                  </p>
                  <p>
                    Cập nhật: {new Date(conversation.updatedAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        {conversation && !loading && (
          <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {saving ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Đang lưu...
                </>
              ) : (
                <>
                  <Save className="mr-2" size={16} />
                  Lưu thay đổi
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupInfoModal;