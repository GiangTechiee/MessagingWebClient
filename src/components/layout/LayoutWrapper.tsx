"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Sidebar from './Sidebar';

// Lazy load SecondarySidebar
const SecondarySidebar = dynamic(() => import('./SecondarySidebar/SecondarySidebar'), {
  loading: () => <div className="w-80 lg:w-96 xl:w-80 2xl:w-96 bg-white border-r border-gray-200 animate-pulse" />
});

interface LayoutWrapperProps {
  children: React.ReactNode;
}

const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<string>('chat');

  // Bỏ isLoading state - không cần thiết
  const updateActiveSection = useCallback(() => {
    const segments = pathname.split("/").filter(Boolean);
    const section = segments[0];
    
    if (section && ["chat", "group", "contact", "add", "profile", "notification"].includes(section)) {
      setActiveSection(section);
    } else {
      setActiveSection("chat");
    }
  }, [pathname]);

  useEffect(() => {
    updateActiveSection();
  }, [updateActiveSection]);

  useEffect(() => {
  const token = sessionStorage.getItem('access_token');
  const isAuthPage = pathname.startsWith('/auth');
  
  if (!token && !isAuthPage) {
    router.push('/auth/login');
  } else if (token && isAuthPage) {
    router.push('/chat');
  }
}, [pathname]);

  const excludedPaths = ['/auth'];
  const excludedSecondaryPaths = ['/profile'];

  const shouldShowSidebar = !excludedPaths.some((path) => pathname.startsWith(path));
  const shouldShowSecondarySidebar = shouldShowSidebar && !excludedSecondaryPaths.some((path) => pathname.startsWith(path));

  const handleSecondarySidebarClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      router.push('/chat');
    }
  }, [router]);

  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <div className="flex-shrink-0">
        <Sidebar />
      </div>

      {shouldShowSecondarySidebar && (
        <div className="hidden md:flex flex-col bg-white border-r border-gray-200 
                       w-80 lg:w-96 xl:w-80 2xl:w-96 flex-shrink-0">
          <SecondarySidebar
            activeSection={activeSection}
            onClose={handleSecondarySidebarClose}
            className="h-full"
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 bg-white">
        {children}
      </div>

      {shouldShowSecondarySidebar && (
        <div className="md:hidden">
          <SecondarySidebar
            activeSection={activeSection}
            onClose={handleSecondarySidebarClose}
          />
        </div>
      )}
    </div>
  );
};

export default React.memo(LayoutWrapper);