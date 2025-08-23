import React from "react";
import { User } from "lucide-react";
import UserCard from "./UserCard";
import { UserResponseDto } from "@/types/user";

interface UserListProps {
  users: UserResponseDto[];
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  showLoadMore?: boolean;
  onLoadMore?: () => void;
  loadMoreLoading?: boolean;
  loadMoreText?: string;
  className?: string;
}

const UserList: React.FC<UserListProps> = ({
  users,
  loading = false,
  loadingText = "Đang tải...",
  emptyText = "Không có người dùng nào",
  showLoadMore = false,
  onLoadMore,
  loadMoreLoading = false,
  loadMoreText = "Xem thêm",
  className = ""
}) => {
  if (loading) {
    return (
      <div className={`flex items-center justify-center py-8 w-full ${className}`}>
        <div className="animate-spin w-6 h-6 border-4 border-[#C85A3F] border-t-transparent rounded-full"></div>
        <span className="ml-2 text-gray-600 text-sm">{loadingText}</span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className={`text-center py-8 w-full ${className}`}>
        <User size={32} className="mx-auto text-gray-400 mb-2" />
        <p className="text-gray-600 text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      {users.map((user) => (
        <UserCard key={user.userId} user={user} />
      ))}
      
      {showLoadMore && onLoadMore && (
        <div className="pt-2 px-4">
          <button
            onClick={onLoadMore}
            disabled={loadMoreLoading}
            className={`w-full px-3 py-2 border rounded-md transition-colors text-sm ${
              loadMoreLoading 
                ? "opacity-50 cursor-not-allowed" 
                : "hover:bg-gray-100"
            }`}
          >
            {loadMoreLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin w-3 h-3 border-2 border-gray-600 border-t-transparent rounded-full"></div>
                <span>Đang tải...</span>
              </div>
            ) : (
              loadMoreText
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default UserList;