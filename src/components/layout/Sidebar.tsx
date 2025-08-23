"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { MessageCircle, Users, Plus, Contact, User, Bell, LogOut, Key, User2 } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { UserResponseDto } from "@/types/user";
import { UserApi } from "@/services/api/userApi";
import ProfileModal from "../profile/ProfileModal";
import { apiClient } from "@/lib/api-client";

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className = "" }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [user, setUser] = useState<UserResponseDto | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const isClickingMenuRef = useRef(false);
  const menuOpenTimeRef = useRef<number>(0);

  useEffect(() => {
    const storedAvatar = sessionStorage.getItem("avatar");
    setAvatar(storedAvatar);

    const fetchUser = async () => {
      try {
        //console.log("Fetching user data...");
        if (!sessionStorage.getItem("access_token")) {
          console.warn("No access token found, redirecting to login");
          router.push("/auth/login");
          return;
        }
        const userData = await UserApi.getCurrentUser();
        //console.log("User data fetched:", userData);
        setUser(userData);
        if (userData.avatar) {
          setAvatar(userData.avatar);
          sessionStorage.setItem("avatar", userData.avatar);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        router.push("/auth/login");
      }
    };
    fetchUser();
  }, [router]);

  // Radical new approach: Use document click with detailed analysis
  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handleDocumentClick = (event: Event) => {
      const clickEvent = event as MouseEvent;
      const target = clickEvent.target as Element;
      
      // Skip if we're still in the process of opening the menu
      if (Date.now() - menuOpenTimeRef.current < 200) {
        //console.log("Menu just opened, ignoring click");
        return;
      }

      // Skip if clicking on menu items
      if (isClickingMenuRef.current) {
        //console.log("Clicking on menu item, ignoring document click");
        return;
      }

      // Check if click is on profile button or menu
      const isProfileButton = profileButtonRef.current?.contains(target);
      const isMenuArea = menuRef.current?.contains(target);
      
      // console.log("Document click analysis:", {
      //   isProfileButton,
      //   isMenuArea,
      //   targetClass: target.className,
      //   targetTag: target.tagName
      // });

      if (!isProfileButton && !isMenuArea) {
        //console.log("Closing menu due to outside click");
        setIsProfileMenuOpen(false);
      }
    };

    // Use capture phase to catch events before they bubble
    document.addEventListener("click", handleDocumentClick, true);
    
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [isProfileMenuOpen]);

  const topIcons = [
    { icon: MessageCircle, label: "Chat", id: "chat" },
    { icon: Users, label: "Group", id: "group" },
    { icon: Plus, label: "Add", id: "add" },
    { icon: Contact, label: "Contact", id: "contact" },
    { icon: Bell, label: "Notification", id: "notification" },
  ];

  const profileOptions = [
    {
      icon: User2,
      label: "Tài khoản của tôi",
      id: "my-account",
      action: () => {
        //console.log("My Account clicked, user:", user);
        if (user) {
          //console.log("Setting isProfileModalOpen to true");
          setIsProfileModalOpen(true);
          setIsProfileMenuOpen(false);
        } else {
          //console.warn("Cannot open modal: No user data");
          router.push("/auth/login");
        }
      },
    },
    {
      icon: Key,
      label: "Đổi mật khẩu",
      id: "change-password",
      action: () => {
        //console.log("Change Password clicked");
        setIsProfileMenuOpen(false);
        router.push("/auth/reset-password");
      },
    },
    {
      icon: LogOut,
      label: "Đăng xuất",
      id: "logout",
      action: () => {
        //console.log("Logging out...");
        setIsProfileMenuOpen(false);
        apiClient.logout();

        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("avatar");
        sessionStorage.removeItem("user");
        router.push("/auth/login");
      },
    },
  ];

  const activeSection = useCallback(() => {
    const segments = pathname.split("/").filter(Boolean);
    const section = segments[0];
    return ["chat", "group", "add", "contact", "notification", "profile"].includes(section) ? section : "chat";
  }, [pathname]);

  const handleIconClick = useCallback((iconId: string) => {
    //console.log("Icon clicked:", iconId);
    if (iconId === "profile") {
      //console.log("Toggling profile menu, current state:", isProfileMenuOpen);
      if (!isProfileMenuOpen) {
        menuOpenTimeRef.current = Date.now();
      }
      setIsProfileMenuOpen(prev => !prev);
    } else {
      setIsProfileMenuOpen(false);
      const destination = sessionStorage.getItem("access_token") ? `/${iconId}` : "/auth/login";
      //console.log("Navigating to:", destination);
      router.push(destination);
    }
  }, [isProfileMenuOpen, router]);

  // Completely different approach: Use onMouseDown and onMouseUp
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleMenuItemInteraction = useCallback((option: any) => {
    return {
      onMouseDown: (e: React.MouseEvent) => {
        //console.log("Menu item mouse down:", option.id);
        e.preventDefault();
        e.stopPropagation();
        isClickingMenuRef.current = true;
      },
      onMouseUp: (e: React.MouseEvent) => {
        //console.log("Menu item mouse up:", option.id);
        e.preventDefault();
        e.stopPropagation();
        
        // Execute action immediately
        option.action();
        
        // Reset flag after a short delay
        setTimeout(() => {
          isClickingMenuRef.current = false;
        }, 100);
      },
      onMouseLeave: () => {
        // Reset flag if mouse leaves without completing click
        setTimeout(() => {
          isClickingMenuRef.current = false;
        }, 50);
      }
    };
  }, []);

  const isActive = useCallback((iconId: string) => activeSection() === iconId, [activeSection]);

  return (
    <>
      <div className={`hidden md:flex md:flex-col h-screen w-16 lg:w-20 bg-[#F5F5DC] border-r border-gray-200 ${className}`}>
        <div className="flex flex-col items-center pt-6 space-y-4">
          {topIcons.map((item) => (
            <button
              key={item.id}
              onClick={() => handleIconClick(item.id)}
              className={`p-3 rounded-lg transition-all duration-200 group ${
                isActive(item.id)
                  ? "bg-[#C85A3F] text-white"
                  : "text-black hover:bg-[#C85A3F] hover:text-white"
              }`}
              aria-label={item.label}
            >
              <item.icon size={24} />
            </button>
          ))}
        </div>
        <div className="flex flex-col items-center mt-auto mb-6 relative">
          <button
            ref={profileButtonRef}
            onClick={() => handleIconClick("profile")}
            className={`p-3 rounded-lg transition-all duration-200 group ${
              isActive("profile") || isProfileMenuOpen
                ? "bg-[#C85A3F] text-white"
                : "text-black hover:bg-[#C85A3F] hover:text-white"
            }`}
            aria-label="Profile"
          >
            {avatar ? (
              <img
                src={avatar}
                alt="User Avatar"
                className="w-6 h-6 rounded-full object-cover"
                onError={() => console.error("Failed to load avatar image")}
              />
            ) : (
              <User size={28} />
            )}
          </button>
          {isProfileMenuOpen && (
            <div 
              ref={menuRef}
              className="absolute bottom-16 left-20 bg-[#F5F5DC] border border-gray-200 rounded-lg shadow-lg w-48 z-[1000] select-none"
            >
              {profileOptions.map((option) => {
                const interactions = handleMenuItemInteraction(option);
                return (
                  <button
                    key={option.id}
                    {...interactions}
                    className="flex items-center w-full px-4 py-2 text-left hover:bg-[#C85A3F] hover:text-white transition-all duration-200 first:rounded-t-lg last:rounded-b-lg cursor-pointer"
                  >
                    <option.icon size={20} className="mr-2" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#F5F5DC] border-t border-gray-200 px-4 py-2 z-[70]">
        <div className="flex items-center justify-around max-w-sm mx-auto relative">
          {topIcons.map((item) => (
            <button
              key={item.id}
              onClick={() => handleIconClick(item.id)}
              className={`p-3 rounded-lg transition-all duration-200 ${
                isActive(item.id)
                  ? "bg-[#C85A3F] text-white"
                  : "text-black hover:bg-[#C85A3F] hover:text-white"
              }`}
              aria-label={item.label}
            >
              <item.icon size={20} />
            </button>
          ))}
          <div className="relative">
            <button
              ref={profileButtonRef}
              onClick={() => handleIconClick("profile")}
              className={`p-3 rounded-lg transition-all duration-200 ${
                isActive("profile") || isProfileMenuOpen
                  ? "bg-[#C85A3F] text-white"
                  : "text-black hover:bg-[#C85A3F] hover:text-white"
              }`}
              aria-label="Profile"
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="User Avatar"
                  className="w-5 h-5 rounded-full object-cover"
                  onError={() => console.error("Failed to load avatar image")}
                />
              ) : (
                <User size={24} />
              )}
            </button>
            {isProfileMenuOpen && (
              <div 
                ref={menuRef}
                className="absolute bottom-16 right-4 bg-[#F5F5DC] border border-gray-200 rounded-lg shadow-lg w-48 z-[1000] select-none"
              >
                {profileOptions.map((option) => {
                  const interactions = handleMenuItemInteraction(option);
                  return (
                    <button
                      key={option.id}
                      {...interactions}
                      className="flex items-center w-full px-4 py-2 text-left hover:bg-[#C85A3F] hover:text-white transition-all duration-200 first:rounded-t-lg last:rounded-b-lg cursor-pointer"
                    >
                      <option.icon size={20} className="mr-2" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {isProfileModalOpen && user && (
        <>
          {/* {console.log("Rendering ProfileModal, isProfileModalOpen:", isProfileModalOpen, "user:", user)} */}
          <ProfileModal
            user={user}
            onClose={() => {
              //console.log("Closing ProfileModal");
              setIsProfileModalOpen(false);
            }}
            onUpdate={(updatedUser) => {
              //console.log("User updated:", updatedUser);
              setUser(updatedUser);
              if (updatedUser.avatar) {
                setAvatar(updatedUser.avatar);
                sessionStorage.setItem("avatar", updatedUser.avatar);
              }
            }}
          />
        </>
      )}
    </>
  );
};

export default React.memo(Sidebar);