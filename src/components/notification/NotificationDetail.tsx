"use client";

import React, { useState } from "react";
import { ArrowLeft, User, UserCheck, UserX, Clock, MessageCircle, AtSign, Users, Bell } from "lucide-react";
import { NotificationResponse, NotificationType } from "@/types/notification";
import { friendRequestApi } from "@/services/api/friendRequestApi";
import { RequestStatus } from "@/types/friend-request";

interface NotificationDetailProps {
  notification: NotificationResponse;
  onBack?: () => void;
  onActionComplete?: (notificationId: string) => void;
}

const NotificationDetail: React.FC<NotificationDetailProps> = ({ 
  notification, 
  onBack,
  onActionComplete 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState<RequestStatus | null>(null);

  const handleFriendRequestResponse = async (status: RequestStatus.APPROVED | RequestStatus.REJECTED) => {
    if (isLoading || actionStatus) return;

    try {
      setIsLoading(true);
      
      // Extract friendRequestId from notification message or implement based on your structure
      // For now, assuming you store it somehow or can derive it
      const friendRequestId = extractFriendRequestId(notification);
      
      if (!friendRequestId) {
        throw new Error("Không tìm thấy ID yêu cầu kết bạn");
      }

      await friendRequestApi.respondFriendRequest(friendRequestId, status);
      setActionStatus(status);
      
      // Notify parent component that action was completed
      onActionComplete?.(notification.notificationId);
      
    } catch (error) {
      console.error("Failed to respond to friend request:", error);
      alert("Có lỗi xảy ra khi xử lý yêu cầu kết bạn");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to extract friend request ID from notification
  const extractFriendRequestId = (notification: NotificationResponse): string | null => {
    // This implementation depends on how you structure your notification data
    // You might need to store friendRequestId in the notification message or add a separate field
    // For demonstration, returning a placeholder - replace with your actual logic
    
    // Example approaches:
    // 1. If stored in message like "Friend request ID: 123"
    // const match = notification.message?.match(/ID:\s*(\d+)/);
    // return match ? match[1] : null;
    
    // 2. If you modify backend to include metadata field
    // return notification.metadata?.friendRequestId || null;
    
    // For now, returning notification ID as placeholder
    return notification.notificationId;
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.FRIEND_REQUEST:
        return <User size={20} className="text-blue-500" />;
      case NotificationType.FRIEND_REQUEST_ACCEPTED:
        return <UserCheck size={20} className="text-green-500" />;
      case NotificationType.FRIEND_REQUEST_REJECTED:
        return <UserX size={20} className="text-red-500" />;
      case NotificationType.MESSAGE:
        return <MessageCircle size={20} className="text-green-500" />;
      case NotificationType.MENTION:
        return <AtSign size={20} className="text-yellow-500" />;
      case NotificationType.GROUP_INVITE:
        return <Users size={20} className="text-purple-500" />;
      default:
        return <Bell size={20} className="text-gray-500" />;
    }
  };

  const getStatusDisplay = () => {
    if (actionStatus === RequestStatus.APPROVED) {
      return (
        <div className="flex items-center space-x-2 text-green-600 bg-green-50 p-3 rounded-lg">
          <UserCheck size={16} />
          <span className="text-sm font-medium">Đã chấp nhận yêu cầu kết bạn</span>
        </div>
      );
    }
    
    if (actionStatus === RequestStatus.REJECTED) {
      return (
        <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <UserX size={16} />
          <span className="text-sm font-medium">Đã từ chối yêu cầu kết bạn</span>
        </div>
      );
    }
    
    return null;
  };

  const shouldShowActionButtons = () => {
    return notification.type === NotificationType.FRIEND_REQUEST && !actionStatus;
  };

  const renderActionButtons = () => {
    if (!shouldShowActionButtons()) {
      return null;
    }

    return (
      <div className="flex space-x-3">
        <button
          onClick={() => handleFriendRequestResponse(RequestStatus.APPROVED)}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors ${
            isLoading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? (
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
          ) : (
            <UserCheck size={16} />
          )}
          <span className="text-sm font-medium">Chấp nhận</span>
        </button>
        
        <button
          onClick={() => handleFriendRequestResponse(RequestStatus.REJECTED)}
          disabled={isLoading}
          className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors ${
            isLoading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {isLoading ? (
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
          ) : (
            <UserX size={16} />
          )}
          <span className="text-sm font-medium">Từ chối</span>
        </button>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg mr-3 -ml-2 md:hidden"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center">
              {getNotificationIcon(notification.type)}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">
                {notification.title || "Thông báo"}
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Clock size={12} />
                <span>{new Date(notification.createdAt).toLocaleString()}</span>
                {!notification.isRead && (
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {/* Notification Message */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-700">
              {notification.message || "Không có nội dung thông báo"}
            </p>
          </div>

          {/* Status Display */}
          {getStatusDisplay()}

          {/* Action Buttons for Friend Requests */}
          {renderActionButtons()}

          {/* Additional Info */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>Loại: {notification.type}</p>
            <p>Trạng thái: {notification.isRead ? 'Đã đọc' : 'Chưa đọc'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetail;