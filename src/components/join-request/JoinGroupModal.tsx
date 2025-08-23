import React from "react";
import { Mail, Copy } from "lucide-react";
import { toast } from "react-toastify";

interface JoinGroupModalProps {
  conversationId: string;
  isOpen: boolean;
  onClose: () => void;
}

const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  conversationId,
  isOpen,
  onClose,
}) => {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const inviteLink = `${baseUrl}/join-request/${conversationId}`;
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink)
      .then(() => {
        toast.success("Link đã được sao chép!");
      })
      .catch((err) => {
        console.error("Lỗi khi sao chép link:", err);
        toast.error("Không thể sao chép link!");
      });
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent("Tham gia nhóm");
    const body = encodeURIComponent(`Hãy tham gia nhóm bằng link sau: ${inviteLink}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    toast.info("Đang mở ứng dụng email...");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-25 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Mời thành viên vào nhóm</h2>
        
        <div className="space-y-4">
          <button
            onClick={handleShareEmail}
            className="flex items-center w-full p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Mail size={20} className="mr-3" />
            <span>Chia sẻ qua email</span>
          </button>
          
          <button
            onClick={handleCopyLink}
            className="flex items-center w-full p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy size={20} className="mr-3" />
            <span>Sao chép link mời</span>
          </button>
          
          <p className="text-sm text-gray-500">
            Gửi link mời cho bạn bè để họ có thể yêu cầu tham gia nhóm.
            Chỉ admin/moderator của nhóm mới có thể phê duyệt yêu cầu.
          </p>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinGroupModal;