"use client";

import React from "react";

const ContactPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Danh bạ
        </h1>
        <p className="text-gray-600 mb-8">
          Chọn một liên hệ để xem thông tin
        </p>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Quản lý danh sách liên hệ
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;