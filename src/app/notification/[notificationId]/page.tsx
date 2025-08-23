"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { notificationApi } from "@/services/api/notificationApi";
import { NotificationResponse } from "@/types/notification";
import NotificationDetail from "@/components/notification/NotificationDetail";
import { Loader2, AlertCircle } from "lucide-react";

const NotificationDetailPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const notificationId = params.notificationId as string;

  const [notification, setNotification] = useState<NotificationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!notificationId) {
      setError("ID thông báo không hợp lệ");
      setLoading(false);
      return;
    }

    const fetchNotification = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await notificationApi.getNotificationById(notificationId);
        setNotification(data);
        
        // Mark as read if not already read
        if (!data.isRead) {
          try {
            await notificationApi.markAsRead(notificationId);
            setNotification(prev => prev ? { ...prev, isRead: true } : null);
          } catch (markReadError) {
            console.error("Failed to mark notification as read:", markReadError);
            // Don't show error to user for this, it's not critical
          }
        }
      } catch (err) {
        console.error("Error fetching notification:", err);
        setError(err instanceof Error ? err.message : "Không thể tải thông báo");
      } finally {
        setLoading(false);
      }
    };

    fetchNotification();
  }, [notificationId]);

  const handleBack = () => {
    router.back();
  };

  const handleActionComplete = async (completedNotificationId: string) => {
    // Optionally refetch the notification to get updated status
    // or navigate back to the notification list
    try {
      const updatedNotification = await notificationApi.getNotificationById(completedNotificationId);
      setNotification(updatedNotification);
    } catch (error) {
      console.error("Failed to refetch notification after action:", error);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#C85A3F] mb-4" />
        <p className="text-gray-600">Đang tải thông báo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} className="text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Có lỗi xảy ra
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-[#C85A3F] text-white rounded-lg hover:bg-[#A84630] transition-colors"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  if (!notification) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Không tìm thấy thông báo
          </h2>
          <p className="text-gray-600 mb-6">
            Thông báo này có thể đã bị xóa hoặc không tồn tại.
          </p>
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-[#C85A3F] text-white rounded-lg hover:bg-[#A84630] transition-colors"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <NotificationDetail
        notification={notification}
        onBack={handleBack}
        onActionComplete={handleActionComplete}
      />
    </div>
  );
};

export default NotificationDetailPage;