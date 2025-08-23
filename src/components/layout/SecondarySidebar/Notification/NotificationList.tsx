"use client";

import React, { useState, useEffect } from "react";
import { Tab } from "@headlessui/react";
import { notificationApi } from "@/services/api/notificationApi";
import { NotificationResponse } from "@/types/notification";
import { useRouter } from "next/navigation";
import FriendRequestList from "./FriendRequestList";
import GroupInviteList from "./GroupInviteList";

interface NotificationListProps {
  onItemSelect?: (notification: NotificationResponse) => void;
  activeItemId?: string | null;
}

const NotificationList: React.FC<NotificationListProps> = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchNotifications = async () => {
      const accessToken = sessionStorage.getItem("access_token");

      if (!accessToken) {
        setError("Vui lòng đăng nhập để xem thông báo");
        router.push("/auth/login");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        await notificationApi.getNotifications();
      } catch (error: unknown) {
        console.error("Lỗi khi tải thông báo:", error);
        const errorMessage = error instanceof Error ? error.message : "Không thể tải thông báo. Vui lòng thử lại.";
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [router]);

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Đang tải thông báo...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Tab.Group>
        <Tab.List className="flex border-b border-gray-200 bg-white">
          <Tab
            className={({ selected }: { selected: boolean }) =>
              `flex-1 py-3 px-4 text-sm font-medium text-center transition-colors ${
                selected
                  ? "border-b-2 border-blue-500 text-blue-500"
                  : "text-gray-500 hover:text-gray-700"
              }`
            }
          >
            Lời mời kết bạn
          </Tab>
          <Tab
            className={({ selected }: { selected: boolean }) =>
              `flex-1 py-3 px-4 text-sm font-medium text-center transition-colors ${
                selected
                  ? "border-b-2 border-blue-500 text-blue-500"
                  : "text-gray-500 hover:text-gray-700"
              }`
            }
          >
            Duyệt vào nhóm
          </Tab>
        </Tab.List>
        <Tab.Panels className="flex-1 overflow-y-auto">
          <Tab.Panel>
            <FriendRequestList />
          </Tab.Panel>
          <Tab.Panel>
            <GroupInviteList />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
};

export default React.memo(NotificationList);