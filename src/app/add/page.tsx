"use client";

import React from "react";

const AddPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Thêm mới
        </h1>
        <p className="text-gray-600 mb-8">
          Chọn tùy chọn để thêm mới
        </p>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Tạo cuộc trò chuyện mới
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Tạo nhóm mới
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Thêm liên hệ
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPage;