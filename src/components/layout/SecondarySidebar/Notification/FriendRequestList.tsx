"use client";

import React, { useState, useEffect } from "react";
import { FriendRequestResponse, RequestStatus } from "@/types/friend-request";
import { friendRequestApi } from "@/services/api/friendRequestApi";
import FriendRequestItem from "./FriendRequestItem";
import { useRouter } from "next/navigation";

const FriendRequestList: React.FC = () => {
  const [requests, setRequests] = useState<FriendRequestResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchRequests = async () => {
      const accessToken = sessionStorage.getItem("access_token");
      if (!accessToken) {
        setError("Vui lòng đăng nhập để xem yêu cầu kết bạn");
        router.push("/auth/login");
        return;
      }

      try {
        setIsLoading(true);
        const response = await friendRequestApi.getFriendRequests();
        const pendingRequests = response.filter(
          (request) => request.status === RequestStatus.PENDING
        );
        setRequests(pendingRequests);
      } catch (err) {
        setError("Không thể tải danh sách yêu cầu kết bạn");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, [router]);

  const handleActionComplete = (friendRequestId: number) => {
    setRequests((prev) => prev.filter((req) => req.friendRequestId !== friendRequestId));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 text-center">
        {error}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="p-4 text-gray-500 text-center">
        Không có lời mời kết bạn nào
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {requests.map((request) => (
        <FriendRequestItem
          key={request.friendRequestId}
          request={request}
          onActionComplete={handleActionComplete}
        />
      ))}
    </div>
  );
};

export default FriendRequestList;