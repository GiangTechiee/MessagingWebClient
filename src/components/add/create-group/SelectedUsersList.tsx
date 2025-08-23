import React from "react";

interface User {
  userId: string;
  fullName: string;
  avatar: string | null;
}

interface SelectedUsersListProps {
  users: User[];
}

const SelectedUsersList: React.FC<SelectedUsersListProps> = ({ users }) => {
  if (users.length === 0) return null;

  return (
    <div className="mt-2">
      <h4 className="text-sm font-medium text-gray-700">Thành viên đã chọn</h4>
      <div className="flex flex-wrap gap-2 mt-2">
        {users.map((user) => (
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
  );
};

export default SelectedUsersList;