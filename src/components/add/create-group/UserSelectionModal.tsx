import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { contactApi } from "@/services/api/contactApi";
import { Contact } from "@/types/contact";

interface User {
  userId: string;
  fullName: string;
  avatar: string | null;
}

interface UserSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (users: User[]) => void;
  selectedUsers: User[];
  maxSelection?: number;
  title?: string;
}

const UserSelectionModal: React.FC<UserSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedUsers,
  maxSelection,
  title = "Chọn thành viên",
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [tempSelectedUsers, setTempSelectedUsers] = useState<User[]>(selectedUsers);
  const [contacts, setContacts] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTempSelectedUsers(selectedUsers);
  }, [selectedUsers, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const fetchContacts = async () => {
        setLoading(true);
        try {
          const response = await contactApi.getAllContacts();
          const contactUsers: User[] = response.data.contacts.map((contact: Contact) => ({
            userId: contact.contact.userId,
            fullName: contact.contact.fullName,
            avatar: contact.contact.avatar,
          }));
          setContacts(contactUsers);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err) {
          setError("Không thể tải danh sách liên hệ");
        } finally {
          setLoading(false);
        }
      };
      fetchContacts();
    }
  }, [isOpen]);

  const handleUserToggle = (user: User) => {
    setTempSelectedUsers((prev) => {
      const isSelected = prev.some((u) => u.userId === user.userId);
      
      if (isSelected) {
        return prev.filter((u) => u.userId !== user.userId);
      } else {
        if (maxSelection && prev.length >= maxSelection) {
          return [user, ...prev.slice(0, maxSelection - 1)];
        }
        return [user, ...prev];
      }
    });
  };

  const handleSubmit = () => {
    onSelect(tempSelectedUsers);
  };

  const filteredUsers = contacts.filter(user =>
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg w-full max-w-md p-6 max-h-[80vh] overflow-y-auto">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>

        {maxSelection && (
          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-700">
              Tối đa {maxSelection} người được chọn
              {tempSelectedUsers.length > 0 && ` (đã chọn ${tempSelectedUsers.length})`}
            </p>
          </div>
        )}

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm người dùng..."
            className="pl-10 p-2 w-full border rounded-md focus:ring-[#C85A3F] focus:border-[#C85A3F]"
          />
        </div>

        {loading && (
          <div className="text-center py-4 text-gray-500">Đang tải...</div>
        )}

        {error && (
          <div className="text-center py-4 text-red-500">{error}</div>
        )}

        {!loading && !error && tempSelectedUsers.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700">
              Đã chọn ({tempSelectedUsers.length}{maxSelection ? `/${maxSelection}` : ''})
            </h4>
            <div className="flex flex-wrap gap-2 mt-2">
              {tempSelectedUsers.map((user) => (
                <div key={user.userId} className="flex flex-col items-center w-16">
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-medium">{user.fullName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-600 truncate w-full text-center">
                    {user.fullName.length > 10 ? `${user.fullName.slice(0, 10)}...` : user.fullName}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                Không tìm thấy người dùng nào
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isSelected = tempSelectedUsers.some((u) => u.userId === user.userId);
                const isDisabled = !!(maxSelection && !isSelected && tempSelectedUsers.length >= maxSelection);
                
                return (
                  <div
                    key={user.userId}
                    className={`flex items-center space-x-3 p-2 rounded-md ${
                      isDisabled 
                        ? 'bg-gray-50 cursor-not-allowed opacity-50' 
                        : 'hover:bg-gray-100 cursor-pointer'
                    }`}
                    onClick={() => !isDisabled && handleUserToggle(user)}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleUserToggle(user)}
                      disabled={isDisabled}
                      className="accent-[#C85A3F] cursor-pointer"
                    />
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.fullName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-medium">{user.fullName.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <span className="text-sm text-gray-900 truncate flex-1">
                      {user.fullName.length > 20 ? `${user.fullName.slice(0, 20)}...` : user.fullName}
                    </span>
                    {isDisabled && (
                      <span className="text-xs text-gray-400">Đã đạt giới hạn</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        <div className="flex space-x-2 mt-4">
          <button
            onClick={handleSubmit}
            disabled={tempSelectedUsers.length === 0}
            className={`px-4 py-2 rounded-md transition-colors ${
              tempSelectedUsers.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[#C85A3F] text-white hover:bg-[#A84630]'
            }`}
          >
            Xác nhận ({tempSelectedUsers.length})
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-md hover:bg-gray-100 transition-colors"
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserSelectionModal;