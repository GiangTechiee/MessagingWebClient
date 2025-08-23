"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { joinRequestApi } from "@/services/api/joinRequestApi";
import { IResponse, ErrorResponse } from "@/types/api";
import { CreateJoinRequestDto, JoinRequestResponseDto } from "@/types/join-request";
import { PublicGroupJoinResponse } from "@/services/api/joinRequestApi";

const JoinGroupPage: React.FC = () => {
  const { conversationId } = useParams();
  const [error, setError] = useState<string | string[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check authentication status
    const token = sessionStorage.getItem("access_token");
    setIsAuthenticated(!!token);

    // If not authenticated, save the current URL for redirect after login
    if (!token && conversationId) {
      sessionStorage.setItem("redirectAfterLogin", `/join-request/${conversationId}`);
    }
  }, [conversationId]);

  const handleJoinRequest = async () => {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }

    if (!conversationId) return;

    setIsLoading(true);
    setError(null);

    try {
      const request: CreateJoinRequestDto = { conversationId: conversationId as string };
      const response: IResponse<JoinRequestResponseDto | PublicGroupJoinResponse> = 
        await joinRequestApi.createJoinRequest(request);

      if (response.statusCode === 200 || response.statusCode === 201) {
        alert("Yêu cầu tham gia nhóm đã được gửi thành công!");
      }
    } catch (err) {
      const errorResponse = err as ErrorResponse;
      setError(errorResponse.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-semibold mb-4">Tham gia nhóm</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {Array.isArray(error) ? error.join(", ") : error}
          </div>
        )}
        
        {isAuthenticated ? (
          <>
            <p className="text-gray-600 mb-6">
              Nhấn nút bên dưới để gửi yêu cầu tham gia nhóm.
            </p>
            <button
              onClick={handleJoinRequest}
              disabled={isLoading}
              className={`w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? "Đang xử lý..." : "Tham gia nhóm"}
            </button>
          </>
        ) : (
          <>
            <p className="text-gray-600 mb-6">
              Bạn cần đăng nhập để tham gia nhóm.
            </p>
            <button
              onClick={() => window.location.href = "/login"}
              className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Đăng nhập
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default JoinGroupPage;