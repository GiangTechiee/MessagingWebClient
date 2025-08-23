"use client";

import React from "react";
import { usePathname } from "next/navigation";
import CreateGroupForm from "./create-group/CreateGroupForm";
import CreateChatForm from "./create-chat/CreateChatForm";
import AddUserForm from "./add-user/AddUserForm";

interface AddContentProps {
  className?: string;
}

const AddContent: React.FC<AddContentProps> = ({ className = "" }) => {
  const pathname = usePathname();

  const renderAddForm = () => {
    switch (pathname) {
      case "/add/new-group":
        return <CreateGroupForm />;
      case "/add/new-chat":
        return <CreateChatForm />;
      case "/add/add-contact":
        return <AddUserForm />;
      default:
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Thêm mới</h2>
            <p className="text-gray-600">
              Chọn một tùy chọn từ sidebar để bắt đầu
            </p>
          </div>
        );
    }
  };

  return (
    <div
      className={`flex justify-center items-center min-h-screen flex-col h-full bg-gray-50 w-full ${className}`}
    >
      {renderAddForm()}
    </div>
  );
};

export default React.memo(AddContent);