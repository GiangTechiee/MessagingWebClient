import React from 'react';
import { Plus } from 'lucide-react';

interface SidebarHeaderProps {
  section: string;
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  onPlusClick?: () => void; // Thêm callback cho nút cộng
}

const SidebarHeader: React.FC<SidebarHeaderProps> = ({ 
  icon: Icon, 
  title, 
  section,
  onPlusClick 
}) => {
  // Kiểm tra xem có hiển thị nút cộng không
  const shouldShowPlusButton = ['chat', 'group', 'contact'].includes(section);

  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200">
      <div className="flex items-center space-x-2">
        <Icon size={20} />
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      </div>
      
      {shouldShowPlusButton && onPlusClick && (
        <button
          onClick={onPlusClick}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title={`Thêm ${title.toLowerCase()}`}
        >
          <Plus size={18} className="text-gray-600 hover:text-gray-800" />
        </button>
      )}
    </div>
  );
};

export default SidebarHeader;