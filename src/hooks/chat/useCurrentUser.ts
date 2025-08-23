import { useMemo } from 'react';

interface UserInfo {
  userId: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
}

export const useCurrentUser = () => {
  const currentUser = useMemo((): UserInfo | null => {
    try {
      const userStr = sessionStorage.getItem("user");
      if (!userStr) return null;

      const user = JSON.parse(userStr) as UserInfo;

      if (!user.userId || !user.username) {
        console.warn("Dữ liệu người dùng không hợp lệ trong sessionStorage:", user);
        return null;
      }

      return user;
    } catch (error) {
      console.error("Lỗi khi phân tích dữ liệu người dùng từ sessionStorage:", error);
      return null;
    }
  }, []);

  return currentUser;
};