import React from 'react';
import { MessageCircle, Users, Contact } from 'lucide-react';

// Định nghĩa SelectedContentData để khớp với SecondarySidebar và LayoutWrapper
interface SelectedContentData {
  title: string;
  subtitle: string;
  avatar: string;
  conversationId: string;
}

interface AddSectionProps {
  onItemSelect: (section: string, data: SelectedContentData) => void;
  activeItemId: string | null; // Thêm prop activeItemId
}

const AddSection: React.FC<AddSectionProps> = ({ onItemSelect, activeItemId }) => {
  // Danh sách các mục trong AddSection
  const addItems = [
    {
      title: 'Tạo cuộc trò chuyện mới',
      subtitle: 'Bắt đầu trò chuyện với ai đó',
      avatar: 'default-avatar.png',
      conversationId: 'new-chat',
      icon: <MessageCircle size={16} />,
    },
    {
      title: 'Tạo nhóm mới',
      subtitle: 'Tạo nhóm chat với nhiều người',
      avatar: 'default-avatar.png',
      conversationId: 'new-group',
      icon: <Users size={16} />,
    },
    {
      title: 'Thêm bạn bè',
      subtitle: 'Thêm người mới vào danh bạ',
      avatar: 'default-avatar.png',
      conversationId: 'add-contact',
      icon: <Contact size={16} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {addItems.map((item) => (
          <button
            key={item.conversationId}
            className={`w-full p-3 text-left rounded-lg transition-colors ${
              activeItemId === item.conversationId
                ? 'bg-[#C85A3F] text-white'
                : 'hover:bg-gray-100'
            }`}
            onClick={() =>
              onItemSelect('add', {
                title: item.title,
                subtitle: item.subtitle,
                avatar: item.avatar,
                conversationId: item.conversationId,
              })
            }
          >
            <div className="flex items-center space-x-3">
              <div
                className={
                  activeItemId === item.conversationId
                    ? 'text-white'
                    : 'text-gray-900'
                }
              >
                {item.icon}
              </div>
              <span
                className={
                  activeItemId === item.conversationId
                    ? 'text-white'
                    : 'text-gray-900'
                }
              >
                {item.title}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AddSection;