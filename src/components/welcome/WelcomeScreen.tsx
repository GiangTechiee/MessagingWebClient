import React from "react";
import { MessageCircle, Users, Contact, Plus } from "lucide-react";

interface WelcomeScreenProps {
  section?: string;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ section }) => {
  const getSectionInfo = (section: string) => {
    const sectionMap = {
      chat: {
        icon: MessageCircle,
        title: 'Tin nhắn',
        description: 'Chọn một cuộc trò chuyện để bắt đầu nhắn tin',
        color: 'blue',
      },
      group: {
        icon: Users,
        title: 'Nhóm',
        description: 'Chọn một nhóm để tham gia cuộc trò chuyện',
        color: 'green',
      },
      contact: {
        icon: Contact,
        title: 'Danh bạ',
        description: 'Chọn một liên hệ để xem thông tin chi tiết',
        color: 'purple',
      },
      add: {
        icon: Plus,
        title: 'Thêm mới',
        description: 'Chọn một tùy chọn để thêm mới',
        color: 'orange',
      },
    };
    return sectionMap[section as keyof typeof sectionMap];
  };

  const sectionInfo = section ? getSectionInfo(section) : null;

  if (sectionInfo) {
    // Welcome screen cho từng section cụ thể
    return (
      <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className={`w-24 h-24 bg-gradient-to-r from-${sectionInfo.color}-500 to-${sectionInfo.color}-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg`}>
              <sectionInfo.icon size={48} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              {sectionInfo.title}
            </h1>
            <p className="text-gray-600 mb-8 leading-relaxed">
              {sectionInfo.description}
            </p>
            <div className="text-sm text-gray-500">
              👈 Chọn một mục từ danh sách bên trái để bắt đầu
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Welcome screen mặc định
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          {/* Logo/Icon */}
          <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <MessageCircle size={48} className="text-white" />
          </div>

          {/* Welcome Text */}
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Chào mừng bạn đến với Chat App
          </h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Kết nối với bạn bè, gia đình và đồng nghiệp một cách dễ dàng. 
            Bắt đầu cuộc trò chuyện ngay hôm nay!
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <MessageCircle size={24} className="text-blue-500 mx-auto mb-2" />
              <h3 className="text-sm font-medium text-gray-800">Tin nhắn</h3>
              <p className="text-xs text-gray-500">Chat riêng tư</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <Users size={24} className="text-green-500 mx-auto mb-2" />
              <h3 className="text-sm font-medium text-gray-800">Nhóm</h3>
              <p className="text-xs text-gray-500">Chat nhóm</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <Contact size={24} className="text-purple-500 mx-auto mb-2" />
              <h3 className="text-sm font-medium text-gray-800">Danh bạ</h3>
              <p className="text-xs text-gray-500">Quản lý liên hệ</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <Plus size={24} className="text-orange-500 mx-auto mb-2" />
              <h3 className="text-sm font-medium text-gray-800">Thêm mới</h3>
              <p className="text-xs text-gray-500">Tạo mới</p>
            </div>
          </div>

          {/* Quick Start */}
          <div className="text-sm text-gray-500">
            👈 Chọn một mục từ thanh bên để bắt đầu
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 text-center">
        <p className="text-xs text-gray-400">
          Phiên bản 1.0.0 • Made with ❤️
        </p>
      </div>
    </div>
  );
};

export default WelcomeScreen;