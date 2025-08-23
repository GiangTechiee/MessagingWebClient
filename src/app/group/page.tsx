"use client";

import React from "react";

const GroupPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Nhóm Chat
        </h1>
        <p className="text-gray-600 mb-8">
          Chọn một nhóm từ sidebar để bắt đầu
        </p>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Xem danh sách nhóm ở sidebar trái
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Tham gia các cuộc trò chuyện nhóm
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupPage;