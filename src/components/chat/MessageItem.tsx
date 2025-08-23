"use client";

import React, { useState } from "react";
import { Reply, Share, MoreVertical, Edit, Trash2, FileText, Image, Video, Headphones, Play } from "lucide-react";
import MediaModal from "./MediaModal";
import { AttachmentResponseDto, FileType } from "@/types/message";

export interface Message {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  timestamp: Date;
  isCurrentUser: boolean;
  isDeleted?: boolean;
  attachments?: AttachmentResponseDto[];
  replyToMessage?: {
    id: string;
    senderName: string;
    content: string;
    isDeleted?: boolean;
  } | null;
}

interface MessageItemProps {
  message: Message;
  onEdit?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onReply?: (messageId: string) => void;
  onShare?: (messageId: string) => void;
  onReplyClick?: (messageId: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({
  message,
  onEdit,
  onDelete,
  onReply,
  onShare,
  onReplyClick,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const getFileIcon = (fileType: FileType) => {
    switch (fileType) {
      case FileType.IMAGE:
        return <Image size={16} />;
      case FileType.VIDEO:
        return <Video size={16} />;
      case FileType.AUDIO:
        return <Headphones size={16} />;
      default:
        return <FileText size={16} />;
    }
  };

  const mediaItems: { src: string; type: "image" | "video" }[] = message.attachments
    ?.filter((att) => [FileType.IMAGE, FileType.VIDEO].includes(att.fileType))
    .map((att) => ({
      src: att.fileUrl,
      type: att.fileType === FileType.VIDEO ? "video" : "image",
    })) || [];

  const handleMediaClick = (index: number) => {
    setSelectedMediaIndex(index);
    setOpenModal(true);
  };

  const renderAttachments = () => {
    if (!message.attachments || message.attachments.length === 0 || message.isDeleted) {
      return null;
    }

    return (
      <div className="mt-2 space-y-2">
        {message.attachments.map((attachment, index) => (
          <div key={attachment.attachmentId} className="flex flex-col space-y-2">
            {attachment.fileType === FileType.IMAGE && attachment.fileUrl ? (
              <div className="relative max-w-[300px] w-full">
                <img
                  src={attachment.fileUrl}
                  alt={attachment.fileName}
                  className="w-full h-auto rounded-lg cursor-pointer object-contain"
                  onClick={() => handleMediaClick(index)}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            ) : attachment.fileType === FileType.VIDEO && attachment.fileUrl ? (
              <div className="relative max-w-[300px] w-full">
                <video
                  poster={attachment.thumbnailUrl}
                  className="w-full h-auto rounded-lg cursor-pointer object-contain"
                  onClick={() => handleMediaClick(index)}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                >
                  <source src={attachment.fileUrl} />
                </video>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play size={32} className="text-white opacity-80" />
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2 p-2 bg-white/10 rounded-lg">
                <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                  {getFileIcon(attachment.fileType)}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm truncate ${
                      message.isCurrentUser ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {attachment.fileName}
                  </p>
                  <p
                    className={`text-xs ${
                      message.isCurrentUser ? "text-white/70" : "text-gray-500"
                    }`}
                  >
                    {attachment.size ? formatFileSize(attachment.size) : "Unknown size"}
                  </p>
                </div>
                <a
                  href={attachment.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-xs px-2 py-1 rounded ${
                    message.isCurrentUser
                      ? "bg-white/20 text-white hover:bg-white/30"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  } transition-colors`}
                >
                  Tải về
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <div
        id={`message-${message.id}`}
        className={`flex mb-4 px-2 sm:px-4 ${
          message.isCurrentUser ? "justify-end" : "justify-start"
        }`}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => {
          setShowActions(false);
          setShowDropdown(false);
        }}
      >
        <div
          className={`flex max-w-[85%] sm:max-w-[70%] ${
            message.isCurrentUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {!message.isCurrentUser && (
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden mr-3 flex-shrink-0">
              {message.senderAvatar ? (
                <img
                  src={message.senderAvatar}
                  alt={message.senderName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="text-xs font-medium">
                  {message.senderName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          )}
          <div className="relative w-full">
            <div
              className={`px-4 py-2 rounded-lg ${
                message.isCurrentUser
                  ? "bg-[#C85A3F] text-white"
                  : "bg-gray-100 text-gray-900"
              }`}
            >
              {!message.isCurrentUser && (
                <p className="text-xs font-medium mb-1 text-gray-600">
                  {message.senderName}
                </p>
              )}
              {message.isDeleted ? (
                <p className="text-sm italic text-gray-500">[Đã xóa]</p>
              ) : (
                <>
                  {message.replyToMessage && (
                    <div
                      className="mb-2 p-2 border-2 border-dashed border-black bg-[#F5F5DC] rounded-lg opacity-70 cursor-pointer hover:bg-[#E6E6C3] transition-colors"
                      onClick={() => onReplyClick?.(message.replyToMessage!.id)}
                    >
                      <p className="font-medium text-xs text-[#1F2937] italic">
                        Trả lời {message.replyToMessage.senderName}
                      </p>
                      <p className="text-xs text-[#1F2937] line-clamp-2">
                        {message.replyToMessage.isDeleted ? "[Đã xóa]" : message.replyToMessage.content}
                      </p>
                    </div>
                  )}
                  {message.content && <p className="text-sm">{message.content}</p>}
                  {renderAttachments()}
                </>
              )}
              <p
                className={`text-xs mt-1 ${
                  message.isCurrentUser ? "text-white/70" : "text-gray-500"
                }`}
              >
                {formatTime(message.timestamp)}
              </p>
            </div>
            {showActions && (
              <div
                className={`absolute top-0 flex items-center space-x-1 ${
                  message.isCurrentUser ? "right-full mr-2" : "left-full ml-2"
                }`}
              >
                <button
                  onClick={() => onReply?.(message.id)}
                  className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                  aria-label="Trả lời"
                >
                  <Reply size={14} className="text-gray-600" />
                </button>
                <button
                  onClick={() => onShare?.(message.id)}
                  className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                  aria-label="Chia sẻ"
                >
                  <Share size={14} className="text-gray-600" />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                    aria-label="Thêm"
                  >
                    <MoreVertical size={14} className="text-gray-600" />
                  </button>
                  {showDropdown && (
                    <div className="absolute top-full mt-1 right-0 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                      <button
                        onClick={() => {
                          onEdit?.(message.id);
                          setShowDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 flex items-center space-x-2"
                      >
                        <Edit size={14} />
                        <span>Sửa</span>
                      </button>
                      <button
                        onClick={() => {
                          onDelete?.(message.id);
                          setShowDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 flex items-center space-x-2 text-red-600"
                      >
                        <Trash2 size={14} />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <MediaModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        media={mediaItems}
        initialIndex={selectedMediaIndex}
      />
    </>
  );
};

export default MessageItem;