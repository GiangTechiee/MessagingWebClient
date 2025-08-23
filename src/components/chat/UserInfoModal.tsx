import React, { useState, useEffect, useCallback } from 'react';
import { UserApi } from '@/services/api/userApi';
import { UserResponseDto } from '@/types/user';
import { X } from 'lucide-react';

interface UserInfoModalProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

const UserInfoModal: React.FC<UserInfoModalProps> = ({ userId, isOpen, onClose }) => {
  const [user, setUser] = useState<UserResponseDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserInfo = useCallback(async () => {
    try {
      setLoading(true);
      const userData = await UserApi.getUserById(userId);
      setUser(userData);
    } catch (err) {
      setError('Không thể tải thông tin người dùng');
      console.error('Error fetching user info:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserInfo();
    }
  }, [isOpen, userId, fetchUserInfo]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 sm:mx-0 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black bg-opacity-20 hover:bg-opacity-30 rounded-full transition-all duration-200 backdrop-blur-sm"
          aria-label="Đóng modal"
        >
          <X size={20} className="text-white" />
        </button>

        {loading ? (
          <div className="animate-pulse">
            {/* Loading Background */}
            <div className="h-32 bg-gradient-to-br from-gray-200 to-gray-300"></div>
            {/* Loading Avatar */}
            <div className="flex justify-center -mt-16 mb-4">
              <div className="w-32 h-32 bg-gray-200 rounded-full border-4 border-white z-10"></div>
            </div>
            {/* Loading Content */}
            <div className="px-6 pb-8 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <div className="h-32 bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center">
              <span className="text-red-600 font-medium">{error}</span>
            </div>
          </div>
        ) : user ? (
          <div>
            {/* Background Section */}
            <div className="relative h-32 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 overflow-hidden">
              {user.background ? (
                <img
                  src={user.background}
                  alt="Background"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
                  <div className="absolute inset-0 bg-black bg-opacity-10"></div>
                  {/* Decorative elements */}
                  <div className="absolute top-4 left-4 w-8 h-8 bg-white bg-opacity-20 rounded-full"></div>
                  <div className="absolute top-8 right-8 w-4 h-4 bg-white bg-opacity-20 rounded-full"></div>
                  <div className="absolute bottom-4 left-8 w-6 h-6 bg-white bg-opacity-20 rounded-full"></div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div className="flex justify-center -mt-16 mb-4 relative z-10">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-white shadow-xl border-4 border-white">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <span className="text-4xl font-bold text-gray-600">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* User Information */}
            <div className="px-6 pb-8 text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{user.fullname}</h3>
              <p className="text-lg text-gray-500 mb-1">@{user.username}</p>
              <p className="text-sm text-gray-400">{user.email}</p>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <span className="text-gray-500">Không có dữ liệu người dùng</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserInfoModal;