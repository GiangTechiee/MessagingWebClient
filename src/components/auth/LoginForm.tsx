"use client";

import { useState } from "react";
import { AuthApi } from "@/services/api/authApi";
import { Login } from "@/types/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { RightColumn } from "./RightColumn";
import { ErrorResponse } from "@/types/api";
import { toast } from "react-toastify";
import { apiClient } from "@/lib/api-client";

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<Login>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<Login>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const validateForm = (): boolean => {
    const newErrors: Partial<Login> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email là bắt buộc";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }
    if (!formData.password) {
      newErrors.password = "Mật khẩu là bắt buộc";
    } else if (formData.password.length < 8) {
      newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setApiError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      const response = await AuthApi.login(formData);

      if (response.statusCode === 201) {
        apiClient.setAuth(response.data.accessToken, response.data);
        AuthApi.saveAuthData(response.data);
        toast.success("Đăng nhập thành công!");

        const redirectUrl = sessionStorage.getItem("redirectAfterLogin");
        sessionStorage.removeItem("redirectAfterLogin");

        setTimeout(() => {
          router.push(redirectUrl || "/chat");
        }, 100);
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('❌ Login error:', error);
      let errorMessage: string;
      if (error.response?.data && 'message' in error.response.data) {
        const errorData = error.response.data as ErrorResponse;
        errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Đăng nhập thất bại. Vui lòng thử lại.";
      } else {
        errorMessage = error.message || "Đăng nhập thất bại. Vui lòng thử lại.";
      }

      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setApiError(null);
    setFormData({
      email: "userdemo@gmail.com",
      password: "UserDemo@1234",
    });

    try {
      const response = await AuthApi.login({
        email: "userdemo@gmail.com",
        password: "UserDemo@1234",
      });

      if (response.statusCode === 201) {
        apiClient.setAuth(response.data.accessToken, response.data);
        AuthApi.saveAuthData(response.data);
        toast.success("Đăng nhập demo thành công!");

        const redirectUrl = sessionStorage.getItem("redirectAfterLogin");
        sessionStorage.removeItem("redirectAfterLogin");

        setTimeout(() => {
          router.push(redirectUrl || "/chat");
        }, 100);
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('❌ Demo login error:', error);
      let errorMessage: string;
      if (error.response?.data && 'message' in error.response.data) {
        const errorData = error.response.data as ErrorResponse;
        errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Đăng nhập demo thất bại. Vui lòng thử lại.";
      } else {
        errorMessage = error.message || "Đăng nhập demo thất bại. Vui lòng thử lại.";
      }

      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-2">
              Chào mừng
            </h1>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              trở lại!
            </h2>
            <p className="text-gray-600 text-lg">
              Đăng nhập để tiếp tục trò chuyện
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Nhập email của bạn"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-2 ml-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Nhập mật khẩu của bạn"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.password ? 'border-red-500' : ''}`}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-2 ml-1">{errors.password}</p>
                )}
              </div>
            </div>

            {apiError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm text-center">{apiError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#C85A3F] hover:bg-[#A64A39] text-white font-semibold py-4 px-6 rounded-xl text-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Đang xử lý...</span>
                </div>
              ) : (
                "Đăng nhập"
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isLoading}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-4 px-6 rounded-xl text-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Đang xử lý...</span>
                </div>
              ) : (
                "Đăng nhập Demo"
              )}
            </button>

            <div className="text-center">
              <Link
                href="/auth/reset-password"
                className="text-[#C85A3F] hover:text-[#A64A39] font-medium transition-colors duration-200 hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>

            <div className="text-center pt-6 border-t border-gray-200">
              <p className="text-gray-600">
                Chưa có tài khoản?{" "}
                <Link
                  href="/auth/register"
                  className="text-[#C85A3F] hover:text-[#A64A39] font-semibold transition-colors duration-200 hover:underline"
                >
                  Đăng ký ngay
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>

      <RightColumn />

      <div className="lg:hidden fixed top-6 left-1/2 transform -translate-x-1/2">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12">
            <Image
              src="/logo/logo.png"
              alt="Gialo Logo"
              width={48}
              height={48}
              className="w-full h-full object-cover rounded-full shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};