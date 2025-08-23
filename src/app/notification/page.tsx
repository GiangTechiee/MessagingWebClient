import React from "react";
import { Bell, ArrowLeft, MousePointer2 } from "lucide-react";

const NotificationPage: React.FC = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="w-20 h-20 bg-[#C85A3F] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Bell size={32} className="text-[#C85A3F]" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Trung tâm thông báo
        </h1>

        {/* Instructions */}
        <div className="space-y-4 text-gray-600">
          <p className="text-lg">
            Chào mừng bạn đến với trung tâm thông báo!
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
              <MousePointer2 size={16} className="mr-2" />
              Cách sử dụng:
            </h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                Nhấn vào biểu tượng thông báo ở thanh bên trái
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                Chọn một thông báo trong danh sách để xem chi tiết
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                Đối với yêu cầu kết bạn, bạn có thể chấp nhận hoặc từ chối ngay tại đây
              </li>
            </ul>
          </div>

          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500 mt-6">
            <ArrowLeft size={16} />
            <span>Hãy bắt đầu bằng cách chọn thông báo từ thanh bên</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPage;