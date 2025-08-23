"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { MessageCircle, Users, Contact, Plus, Bell } from "lucide-react";
import { ConversationResponseDto, ConversationType } from "@/types/conversation";
import { Contact as ContactType } from "@/types/contact";
import { SelectedContentData } from "@/types/layout";
import { NotificationResponse } from "@/types/notification";
import SidebarHeader from "./SidebarHeader";
import ConversationList from "./Conversation/ConversationList";
import ContactList from "./ContactList";
import AddSection from "./AddSection";
import NotificationList from "./Notification/NotificationList";
import { conversationApi } from "@/services/api/conversationApi";

interface SecondarySidebarProps {
  activeSection: string;
  onClose: () => void;
  className?: string;
}

const SecondarySidebar: React.FC<SecondarySidebarProps> = ({
  activeSection,
  onClose,
  className = "",
}) => {
  const [conversations, setConversations] = useState<ConversationResponseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showMobileSidebar, setShowMobileSidebar] = useState(true);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    const section = segments[0];
    const itemId = segments[1];
    if (
      (section === "chat" ||
        section === "group" ||
        section === "contact" ||
        section === "add" ||
        section === "notification") &&
      itemId
    ) {
      setActiveItemId(itemId);
    } else {
      setActiveItemId(null);
    }
  }, [pathname]);

  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && activeSection) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      if (isMobile) {
        document.body.style.overflow = "unset";
      }
    };
  }, [activeSection]);

  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    const itemId = segments[1];
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    if (isMobile) {
      setShowMobileSidebar(!itemId);
    }
  }, [pathname]);

  useEffect(() => {
    if (activeSection === "chat" || activeSection === "group") {
      fetchConversations(true);
    }
  }, [activeSection]);

  const fetchConversations = async (reset = false) => {
    if (activeSection !== "chat" && activeSection !== "group") return;

    const page = reset ? 1 : currentPage + 1;
    const type =
      activeSection === "chat"
        ? ConversationType.DIRECT
        : ConversationType.GROUP;

    try {
      if (reset) {
        setLoading(true);
        setConversations([]);
      } else {
        setLoadingMore(true);
      }

      const newConversations = await conversationApi.getConversations(page, 20, type);
      if (reset) {
        setConversations(newConversations);
        setCurrentPage(1);
      } else {
        setConversations((prev) => [...prev, ...newConversations]);
        setCurrentPage(page);
      }
      setHasMore(newConversations.length === 20);
    } catch (error) {
      console.error("Lỗi khi tải cuộc trò chuyện:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Xử lý khi nhấn nút cộng trong header
  const handlePlusClick = () => {
    let data: SelectedContentData;

    switch (activeSection) {
      case 'chat':
        data = {
          title: 'Tạo cuộc trò chuyện mới',
          subtitle: 'Bắt đầu trò chuyện với ai đó',
          avatar: 'default-avatar.png',
          conversationId: 'new-chat',
        };
        break;
      case 'group':
        data = {
          title: 'Tạo nhóm mới',
          subtitle: 'Tạo nhóm chat với nhiều người',
          avatar: 'default-avatar.png',
          conversationId: 'new-group',
        };
        break;
      case 'contact':
        data = {
          title: 'Thêm liên hệ',
          subtitle: 'Thêm người mới vào danh bạ',
          avatar: 'default-avatar.png',
          conversationId: 'add-contact',
        };
        break;
      default:
        return;
    }

    // Sử dụng logic giống như trong AddSection
    handleAddItemSelect('add', data);
  };

  const getSectionTitle = (section: string) => {
    const titles: Record<string, string> = {
      chat: "Tin nhắn",
      group: "Nhóm",
      contact: "Danh bạ",
      add: "Thêm mới",
      notification: "Thông báo",
    };
    return titles[section] || section;
  };

  const getSectionIcon = (section: string) => {
    const icons: Record<string, React.ComponentType<{ size?: number }>> = {
      chat: MessageCircle,
      group: Users,
      contact: Contact,
      add: Plus,
      notification: Bell,
    };
    return icons[section] || Bell;
  };

  const handleConversationClick = (conversation: ConversationResponseDto) => {
    setActiveItemId(conversation.conversationId);
    const sectionPath = activeSection === "chat" ? "chat" : "group";
    router.push(`/${sectionPath}/${conversation.conversationId}`);
  };

  const handleContactClick = (contact: ContactType) => {
    if (!contact.contactId) {
      console.error("ID liên hệ không xác định:", contact);
      return;
    }
    setActiveItemId(contact.contactId);
    router.push(`/contact/${contact.contactId}`);
  };

  const handleAddItemSelect = (section: string, data: SelectedContentData) => {
    setActiveItemId(data.conversationId);
    router.push(`/add/${data.conversationId}`);
  };

  const handleNotificationClick = (notification: NotificationResponse) => {
    setActiveItemId(notification.notificationId);
    router.push(`/notification/${notification.notificationId}`);
  };

  const renderSectionContent = (section: string) => {
    switch (section) {
      case "chat":
      case "group":
        return (
          <ConversationList
            conversations={conversations}
            loading={loading}
            loadingMore={loadingMore}
            hasMore={hasMore}
            section={section}
            onConversationClick={handleConversationClick}
            onLoadMore={() => fetchConversations(false)}
            activeItemId={activeItemId}
          />
        );
      case "contact":
        return (
          <ContactList
            onItemSelect={handleContactClick}
            activeItemId={activeItemId}
          />
        );
      case "add":
        return (
          <AddSection
            onItemSelect={handleAddItemSelect}
            activeItemId={activeItemId}
          />
        );
      case "notification":
        return (
          <NotificationList
            onItemSelect={handleNotificationClick}
            activeItemId={activeItemId}
          />
        );
      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-500">
              Nội dung cho {getSectionTitle(section)}
            </p>
          </div>
        );
    }
  };

  return (
    <>
      <div className={`hidden md:flex md:flex-col h-full bg-white ${className}`}>
        <div className="flex-shrink-0 border-b border-gray-200">
          <SidebarHeader
            section={activeSection}
            icon={getSectionIcon(activeSection)}
            title={getSectionTitle(activeSection)}
            onPlusClick={handlePlusClick} // Truyền callback cho nút cộng
          />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {renderSectionContent(activeSection)}
        </div>
      </div>
      {showMobileSidebar && (
        <div className="md:hidden fixed inset-0 z-[60] bg-white flex flex-col">
          <div className="flex items-center p-4 border-b border-gray-200 flex-shrink-0">
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg mr-3"
            >
              ←
            </button>
            <SidebarHeader
              section={activeSection}
              icon={getSectionIcon(activeSection)}
              title={getSectionTitle(activeSection)}
              onPlusClick={handlePlusClick} // Truyền callback cho nút cộng cho mobile
            />
          </div>
          <div className="flex-1 overflow-y-auto p-4 pb-20">
            {renderSectionContent(activeSection)}
          </div>
        </div>
      )}
    </>
  );
};

export default React.memo(SecondarySidebar);