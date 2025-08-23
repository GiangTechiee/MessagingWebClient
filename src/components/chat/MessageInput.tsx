"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X } from "lucide-react";
import { socketService } from "@/services/socket/socketService";

interface MessageInputProps {
  onSendMessage?: (message: string, replyToMessageId?: string) => void;
  onAttachFile?: (file: File, replyToMessageId?: string) => void;
  placeholder?: string;
  disabled?: boolean;
  replyToMessage?: {
    id: string;
    senderName: string;
    content: string;
  } | null;
  onCancelReply?: () => void;
  conversationId?: string;
}

const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onAttachFile,
  placeholder = "Nhập tin nhắn...",
  disabled = false,
  replyToMessage,
  onCancelReply,
  conversationId,
}) => {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Gửi typing status khi isTyping thay đổi
  useEffect(() => {
    if (conversationId && socketService.isConnected()) {
      //console.log(`[MessageInput] Emitting typing status: ${isTyping} for conversation: ${conversationId}`);
      socketService.emitTyping(conversationId, isTyping);
    }
  }, [isTyping, conversationId]);

  // Cleanup khi component unmount hoặc conversation thay đổi
  useEffect(() => {
    return () => {
      if (conversationId && isTyping && socketService.isConnected()) {
        //console.log(`[MessageInput] Cleanup: Stopping typing for conversation: ${conversationId}`);
        socketService.emitTyping(conversationId, false);
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [conversationId, isTyping]);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage?.(message.trim(), replyToMessage?.id);
      setMessage("");
      
      // Dừng typing ngay lập tức khi gửi tin nhắn
      if (isTyping) {
        setIsTyping(false);
      }
      
      if (textareaRef.current) {
        textareaRef.current.style.height = "40px";
      }
      onCancelReply?.();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAttachFile?.(file, replyToMessage?.id);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onCancelReply?.();
      
      // Dừng typing khi gửi file
      if (isTyping) {
        setIsTyping(false);
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Determine typing status based on content
    const shouldBeTyping = value.trim().length > 0;
    
    if (shouldBeTyping !== isTyping) {
      //console.log(`[MessageInput] Typing status change: ${isTyping} -> ${shouldBeTyping}`);
      setIsTyping(shouldBeTyping);
    }
    
    // Set timeout to stop typing after 3 seconds of inactivity
    if (shouldBeTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        //console.log("[MessageInput] Typing timeout - stopping typing");
        setIsTyping(false);
      }, 3000);
    }

    // Auto-resize textarea
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const truncateContent = (content: string, maxLength: number = 50) => {
    if (content.length <= maxLength) return content;
    return `${content.slice(0, maxLength)}...`;
  };

  return (
    <div className="p-4 border-t border-gray-200 bg-white">
      {replyToMessage && (
        <div className="flex items-center justify-between bg-gray-100 p-2 rounded-t-lg">
          <div className="text-sm text-gray-600">
            Đang trả lời <span className="font-medium">{replyToMessage.senderName}</span>:{" "}
            {truncateContent(replyToMessage.content)}
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 hover:bg-gray-200 rounded-full transition-colors"
            aria-label="Hủy trả lời"
          >
            <X size={16} className="text-gray-600" />
          </button>
        </div>
      )}
      <div className="flex items-end space-x-3">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          aria-label="Đính kèm file"
        >
          <Paperclip size={20} className="text-gray-600" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        />
        <div className="flex-1 flex items-end">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInput}
            onKeyPress={handleKeyPress}
            disabled={disabled}
            placeholder={placeholder}
            className="w-full resize-none rounded-lg border border-gray-300 px-4 py-2 focus:border-[#C85A3F] focus:outline-none focus:ring-1 focus:ring-[#C85A3F] disabled:bg-gray-100 disabled:cursor-not-allowed"
            style={{
              minHeight: "40px",
              maxHeight: "120px",
              overflowY: message.length > 100 ? "auto" : "hidden",
            }}
          />
          <button
            onClick={handleSend}
            disabled={!message.trim() || disabled}
            className="ml-2 p-2 rounded-lg bg-[#C85A3F] text-white hover:bg-[#B54A35] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            aria-label="Gửi"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;