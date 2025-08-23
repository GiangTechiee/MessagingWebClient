"use client";

import React, { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { SelectedContentData } from "@/types/layout";
import { NotificationResponse } from "@/types/notification";
import dynamic from 'next/dynamic';

const ChatContent = dynamic(() => import('../chat/ChatContent'), {
  loading: () => <ContentSkeleton type="chat" />
});

const ContactContent = dynamic(() => import('../contact/ContactContent'), {
  loading: () => <ContentSkeleton type="contact" />
});

const AddContent = dynamic(() => import('../add/AddContent'), {
  loading: () => <ContentSkeleton type="add" />
});

const WelcomeScreen = dynamic(() => import('../welcome/WelcomeScreen'), {
  loading: () => <ContentSkeleton type="welcome" />
});

const NotificationDetail = dynamic(() => import('../notification/NotificationDetail'), {
  loading: () => <ContentSkeleton type="notification" />
});

interface ContentDisplayProps {
  section?: string;
  data?: SelectedContentData | NotificationResponse;
  onBack?: () => void;
  className?: string;
  onNotificationActionComplete?: (notificationId: string) => void;
}

const ContentSkeleton = ({ type }: { type: string }) => (
  <div className="h-full flex flex-col animate-pulse">
    {type === 'chat' && (
      <>
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
            <div>
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-4 pb-20 md:pb-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-start space-x-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
    {type === 'contact' && (
      <div className="pb-20 md:pb-0">
        <div className="p-4 border-b border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="h-40 bg-gray-200"></div>
        <div className="relative -mt-16 mx-auto w-32 h-32 rounded-full bg-gray-200 border-4 border-white"></div>
      </div>
    )}
    {(type === 'add' || type === 'welcome' || type === 'notification') && (
      <div className="flex items-center justify-center h-full pb-20 md:pb-0">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto"></div>
          <div className="h-6 bg-gray-200 rounded w-32 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-48 mx-auto"></div>
        </div>
      </div>
    )}
  </div>
);

// Type guard to check if data is NotificationResponse
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isNotificationResponse = (data: any): data is NotificationResponse => {
  return data && typeof data === 'object' && 'notificationId' in data && 'type' in data;
};

const ContentDisplay: React.FC<ContentDisplayProps> = ({
  section,
  data,
  onBack,
  className = "",
  onNotificationActionComplete
}) => {
  const renderContent = () => {
    if (!section) {
      return (
        <Suspense fallback={<ContentSkeleton type="welcome" />}>
          <div className="h-full pb-20 md:pb-0">
            <WelcomeScreen />
          </div>
        </Suspense>
      );
    }

    if (data) {
      // Handle notification detail
      if (section === "notification" && isNotificationResponse(data)) {
        return (
          <Suspense fallback={<ContentSkeleton type="notification" />}>
            <div className="h-full pb-20 md:pb-0">
              <NotificationDetail 
                notification={data} 
                onBack={onBack}
                onActionComplete={onNotificationActionComplete}
              />
            </div>
          </Suspense>
        );
      }
      
      // Handle other data types (SelectedContentData)
      const selectedData = data as SelectedContentData;
      
      if ((section === "chat" || section === "group") && selectedData.conversationId) {
        return (
          <Suspense fallback={<ContentSkeleton type="chat" />}>
            <div className="h-full pb-20 md:pb-0">
              <ChatContent data={selectedData} onBack={onBack} isGroup={section === "group"} />
            </div>
          </Suspense>
        );
      }
      if (section === "contact" && selectedData.subtitle) {
        return (
          <Suspense fallback={<ContentSkeleton type="contact" />}>
            <div className="h-full pb-20 md:pb-0">
              <ContactContent data={selectedData} onBack={onBack} />
            </div>
          </Suspense>
        );
      }
    }

    switch (section) {
      case "add":
        return (
          <Suspense fallback={<ContentSkeleton type="add" />}>
            <div className="h-full pb-20 md:pb-0">
              <AddContent />
            </div>
          </Suspense>
        );
      case "profile":
        return (
          <div className="flex items-center justify-center h-full pb-20 md:pb-0">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Hồ sơ</h2>
              <p className="text-gray-600">Thông tin cá nhân của bạn</p>
            </div>
          </div>
        );
      case "notification":
        return (
          <div className="flex items-center justify-center h-full pb-20 md:pb-0">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Thông báo</h2>
              <p className="text-gray-600">Chọn một thông báo để xem chi tiết</p>
            </div>
          </div>
        );
      default:
        return (
          <Suspense fallback={<ContentSkeleton type="welcome" />}>
            <div className="h-full pb-20 md:pb-0">
              <WelcomeScreen section={section} />
            </div>
          </Suspense>
        );
    }
  };

  const renderMobileHeader = () => {
    if (!section || !data || !onBack) return null;
    
    // Don't render header for notification detail as it has its own header
    if (section === "notification" && isNotificationResponse(data)) {
      return null;
    }

    const selectedData = data as SelectedContentData;
    
    return (
      <div className="md:hidden flex items-center p-4 border-b border-gray-200 bg-white flex-shrink-0">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg mr-3 -ml-2"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center min-w-0">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden mr-3 flex-shrink-0">
            {selectedData.avatar && (selectedData.avatar.startsWith('http') || selectedData.avatar.startsWith('https')) ? (
              <img
                src={selectedData.avatar}
                alt={selectedData.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="text-xs font-medium">{selectedData.title.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{selectedData.title}</h3>
            <p className="text-sm text-gray-500 truncate">{selectedData.subtitle}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${className}`}>
      {renderMobileHeader()}
      
      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
};

export default React.memo(ContentDisplay);