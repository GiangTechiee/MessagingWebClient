"use client";

import React, { useState } from "react";
import { UserCheck, UserX } from "lucide-react";
import { FriendRequestResponse, RequestStatus } from "@/types/friend-request";
import { friendRequestApi } from "@/services/api/friendRequestApi";
import Image from "next/image";

interface FriendRequestItemProps {
  request: FriendRequestResponse;
  onActionComplete: (friendRequestId: number) => void;
}

const FriendRequestItem: React.FC<FriendRequestItemProps> = ({ request, onActionComplete }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleRespond = async (status: RequestStatus.APPROVED | RequestStatus.REJECTED) => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      await friendRequestApi.respondFriendRequest(request.friendRequestId.toString(), status);
      onActionComplete(request.friendRequestId);
    } catch (error) {
      console.error("Failed to respond to friend request:", error);
      alert("Có lỗi xảy ra khi xử lý yêu cầu kết bạn");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-start p-4 bg-white border-b border-gray-200 hover:bg-gray-50 transition-colors">
      <div className="flex-shrink-0">
        {request.sender?.avatar ? (
          <Image
            src={request.sender.avatar}
            alt={request.sender.fullName}
            width={48}
            height={48}
            className="rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500 font-medium text-lg">
              {request.sender?.fullName[0] || "U"}
            </span>
          </div>
        )}
      </div>
      <div className="flex-1 ml-4 min-w-0">
        <div>
          <p className="font-semibold text-gray-900 truncate">{request.sender?.fullName || "Unknown User"}</p>
          <p className="text-sm text-gray-500 truncate">@{request.sender?.username || "unknown"}</p>
        </div>
        {request.status === RequestStatus.PENDING && (
          <div className="flex space-x-2 mt-2">
            <button
              onClick={() => handleRespond(RequestStatus.APPROVED)}
              disabled={isLoading}
              className={`flex items-center px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <UserCheck size={16} />
              )}
              <span className="ml-1 text-sm">Đồng ý</span>
            </button>
            <button
              onClick={() => handleRespond(RequestStatus.REJECTED)}
              disabled={isLoading}
              className={`flex items-center px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <UserX size={16} />
              )}
              <span className="ml-1 text-sm">Từ chối</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendRequestItem;