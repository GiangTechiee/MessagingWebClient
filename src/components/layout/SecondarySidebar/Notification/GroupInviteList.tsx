"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { joinRequestApi } from "@/services/api/joinRequestApi";
import { JoinRequestResponseDto, RequestStatus } from "@/types/join-request";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface GroupedJoinRequest {
  conversationId: string;
  conversationTitle: string;
  conversationAvatar: string;
  requests: JoinRequestResponseDto[];
}

const GroupInviteList: React.FC = () => {
  const [groupedRequests, setGroupedRequests] = useState<GroupedJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingRequests, setProcessingRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchJoinRequests();
  }, []);

  const fetchJoinRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await joinRequestApi.getMyJoinRequests();
      //console.log("API response:", response.data);
      const grouped = groupRequestsByConversation(response.data);
      setGroupedRequests(grouped);
    } catch (error) {
      console.error("Error fetching join requests:", error);
      setError(error instanceof Error ? error.message : "Không thể tải yêu cầu tham gia nhóm");
    } finally {
      setLoading(false);
    }
  };

  const groupRequestsByConversation = (requests: JoinRequestResponseDto[]): GroupedJoinRequest[] => {
    const grouped = requests.reduce((acc, request) => {
      const conversationId = request.conversationId;
      if (!acc[conversationId]) {
        acc[conversationId] = {
          conversationId,
          conversationTitle: request.conversation?.title || "Nhóm không có tên",
          conversationAvatar: request.conversation?.groupAvatar || "avatars/default-group-avatar.jpg",
          requests: [],
        };
      }
      acc[conversationId].requests.push(request);
      return acc;
    }, {} as Record<string, GroupedJoinRequest>);

    return Object.values(grouped).sort((a, b) => 
      new Date(b.requests[0].requestedAt).getTime() - new Date(a.requests[0].requestedAt).getTime()
    );
  };

  const handleRespondRequest = async (joinRequestId: string, status: RequestStatus) => {
    try {
      setProcessingRequests(prev => new Set([...prev, joinRequestId]));
      await joinRequestApi.respondJoinRequest({
        joinRequestId,
        status,
      });
      await fetchJoinRequests();
    } catch (error) {
      console.error("Error responding to join request:", error);
      alert(error instanceof Error ? error.message : "Có lỗi xảy ra khi xử lý yêu cầu");
    } finally {
      setProcessingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(joinRequestId);
        return newSet;
      });
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    if (diffInMinutes < 1) return "Vừa xong";
    if (diffInMinutes < 60) return `${diffInMinutes} phút trước`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    return date.toLocaleDateString("vi-VN");
  };

  const getValidImageSrc = (src: string): string => {
    if (src.startsWith("http://") || src.startsWith("https://")) return src;
    return src.startsWith("/") ? src : `/${src}`;
  };

  if (loading) {
    return (
      <div className="p-4 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
        <p className="text-gray-500 mt-2">Đang tải...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-500">{error}</p>
        <button
          onClick={fetchJoinRequests}
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (groupedRequests.length === 0) {
    return (
      <div className="p-4 text-gray-500 text-center">
        Không có yêu cầu vào nhóm nào
      </div>
    );
  }

  return (
    <div className="max-h-full overflow-y-auto">
      <div className="space-y-4 p-4">
        {groupedRequests.map((group) => (
          <div
            key={group.conversationId}
            className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-300 flex-shrink-0">
                  <Image
                    src={getValidImageSrc(group.conversationAvatar)}
                    alt={group.conversationTitle}
                    width={48}
                    height={48}
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 line-clamp-1">
                    {group.conversationTitle}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {group.requests.length} yêu cầu tham gia
                  </p>
                </div>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {group.requests.map((request) => {
                const isProcessing = processingRequests.has(request.joinRequestId);
                
                return (
                  <div
                    key={request.joinRequestId}
                    className="p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-300 flex-shrink-0">
                        <Image
                          src={getValidImageSrc(request.user?.avatar || "/avatars/default-avatar.jpg")}
                          alt={request.user?.fullName || "Người dùng"}
                          width={48}
                          height={48}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div>
                          <p className="font-medium text-gray-900 truncate">
                            {request.user?.fullName || "Người dùng"}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            @{request.user?.username || "unknown"}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatTimeAgo(request.requestedAt)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <button
                            onClick={() => handleRespondRequest(request.joinRequestId, RequestStatus.APPROVED)}
                            disabled={isProcessing}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {isProcessing ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <>
                                <CheckIcon className="w-4 h-4 mr-1" />
                                Duyệt
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleRespondRequest(request.joinRequestId, RequestStatus.REJECTED)}
                            disabled={isProcessing}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {isProcessing ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <>
                                <XMarkIcon className="w-4 h-4 mr-1" />
                                Từ chối
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupInviteList;