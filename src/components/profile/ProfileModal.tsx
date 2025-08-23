"use client";

import React, { useState, useCallback } from "react";
import { UserResponseDto, UpdateUserDto } from "@/types/user";
import { UserApi } from "@/services/api/userApi";
import { Edit3 } from "lucide-react";

interface ProfileModalProps {
  user: UserResponseDto;
  onClose: () => void;
  onUpdate: (updatedUser: UserResponseDto) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose, onUpdate }) => {
  const [formData, setFormData] = useState<UpdateUserDto>({
    username: user.username || "",
    fullname: user.fullname || "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, type: "avatar" | "background") => {
    const file = e.target.files?.[0];
    if (file) {
      //console.log(`File selected for ${type}:`, file.name);
      if (type === "avatar") {
        setAvatarFile(file);
      } else {
        setBackgroundFile(file);
      }
    }
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      //console.log("Submitting profile update:", { formData, avatarFile, backgroundFile });
      let updatedUser = { ...user };

      // Update user info
      if (formData.username !== user.username || formData.fullname !== user.fullname) {
        const updateData: UpdateUserDto = {
          username: formData.username,
          fullname: formData.fullname,
        };
        //console.log("Updating user info:", updateData);
        updatedUser = await UserApi.updateUser(updateData);
      }

      // Upload avatar
      if (avatarFile) {
        //console.log("Uploading avatar...");
        updatedUser = await UserApi.uploadAvatar(avatarFile);
      }

      // Upload background
      if (backgroundFile) {
        //console.log("Uploading background...");
        updatedUser = await UserApi.uploadBackground(backgroundFile);
      }

      //console.log("Profile update successful:", updatedUser);
      onUpdate(updatedUser);
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Có lỗi xảy ra khi cập nhật thông tin";
      console.error("Profile update failed:", errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [formData, avatarFile, backgroundFile, user, onUpdate, onClose]);

  if (!user) {
    console.error("No user data provided to ProfileModal");
    return null;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[2000] bg-black bg-opacity-20 p-4 md:p-6">
      {/* Mobile: Full screen minus bottom sidebar */}
      <div className="bg-[#F5F5DC] rounded-lg shadow-xl w-full h-full md:h-auto md:max-w-md md:w-full max-h-[90vh] overflow-y-auto md:overflow-visible">
        
        {/* Background Section with Edit */}
        <div className="relative h-24 md:h-32 w-full rounded-t-lg overflow-hidden group">
          <img
            src={user.background || "/avatars/default-background.jpg"}
            alt="Background"
            className="w-full h-full object-cover"
            onError={() => console.error("Failed to load background image")}
          />
          <label className="absolute top-2 right-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-2 cursor-pointer transition-all duration-200 opacity-0 group-hover:opacity-100">
            <Edit3 size={16} className="text-white" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e, "background")}
              className="hidden"
            />
          </label>
        </div>

        <div className="px-4 md:px-6 pb-4 md:pb-6 relative">
          {/* Avatar Section with Edit */}
          <div className="relative -mt-12 mb-4">
            <div className="relative inline-block group">
              <img
                src={user.avatar || "/default-avatar.jpg"}
                alt="Avatar"
                className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover border-4 border-[#F5F5DC] shadow-lg"
                onError={() => console.error("Failed to load avatar image")}
              />
              <label className="absolute bottom-1 right-1 bg-[#C85A3F] hover:bg-[#A84733] rounded-full p-1.5 cursor-pointer transition-all duration-200 shadow-lg opacity-0 group-hover:opacity-100">
                <Edit3 size={12} className="text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, "avatar")}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* User Info Section - Left Aligned */}
            <div className="text-left space-y-1">
              <h2 className="text-lg md:text-xl font-bold text-gray-800">{user.fullname || "N/A"}</h2>
              <p className="text-gray-600 text-sm md:text-base">@{user.username || "N/A"}</p>
              <p className="text-xs md:text-sm text-gray-500">{user.email || "N/A"}</p>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                  Tên người dùng
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C85A3F] focus:border-transparent text-sm"
                />
              </div>

              <div>
                <label htmlFor="fullname" className="block text-sm font-medium text-gray-700 mb-1">
                  Họ và tên
                </label>
                <input
                  type="text"
                  id="fullname"
                  name="fullname"
                  value={formData.fullname}
                  onChange={handleInputChange}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C85A3F] focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* System Info Section - Compact */}
            <div className="text-xs text-gray-500 space-y-1 py-3 border-t border-gray-200">
              <div>ID: {user.userId || "N/A"} • Vai trò: {user.role || "N/A"}</div>
              <div>
                Trạng thái: <span className={`${
                  user.isActive 
                    ? "text-green-600 font-medium" 
                    : "text-red-600 font-medium"
                }`}>
                  {user.isActive ? "Bình thường" : "Hạn chế"}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse md:flex-row justify-end gap-2 pt-3 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  //console.log("Cancel button clicked");
                  onClose();
                }}
                className="w-full md:w-auto px-4 py-2 text-gray-600 hover:text-[#C85A3F] hover:bg-gray-50 rounded-lg transition-all duration-200 text-sm font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full md:w-auto px-4 py-2 bg-[#C85A3F] text-white rounded-lg hover:bg-[#A84733] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm font-medium"
              >
                {isLoading ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ProfileModal);