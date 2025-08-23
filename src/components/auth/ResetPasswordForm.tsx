"use client";

import { useState, useEffect } from "react";
import { AuthApi } from "@/services/api/authApi";
import { ResetPassword } from "@/types/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { RightColumn } from "./RightColumn";
import { ErrorResponse } from "@/types/api";

export const ResetPasswordForm: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<ResetPassword>({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Partial<ResetPassword>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated
    const accessToken = sessionStorage.getItem("access_token");
    setIsAuthenticated(!!accessToken);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpSent && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [otpSent, countdown]);

  const validateEmail = (): boolean => {
    const newErrors: Partial<ResetPassword> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email là bắt buộc";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateResetForm = (): boolean => {
    const newErrors: Partial<ResetPassword> = {};

    if (!formData.otp.trim()) {
      newErrors.otp = "Mã OTP là bắt buộc";
    } else if (formData.otp.length !== 6) {
      newErrors.otp = "Mã OTP phải có 6 chữ số";
    }
    if (!formData.newPassword) {
      newErrors.newPassword = "Mật khẩu mới là bắt buộc";
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = "Mật khẩu phải có ít nhất 8 ký tự";
    }
    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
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

  const handleSendOtp = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (!validateEmail()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      const response = await AuthApi.forgotPassword(formData.email);
      if (response.statusCode === 200 || response.statusCode === 201) {
        setOtpSent(true);
        setCountdown(60);
        setCanResend(false);
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      let errorMessage: string;
      if (error.response?.data) {
        const errorData = error.response.data as ErrorResponse;
        errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Gửi OTP thất bại. Vui lòng thử lại.";
      } else {
        errorMessage = error.message || "Gửi OTP thất bại. Vui lòng thử lại.";
      }
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateResetForm()) return;

    setIsLoading(true);
    setApiError(null);

    try {
      const response = await AuthApi.resetPassword({
        email: formData.email,
        otp: formData.otp,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });
      
      if (response.statusCode === 200 || response.statusCode === 201) {
        // Show success message and redirect to login
        router.push("/auth/login?message=Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.");
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      let errorMessage: string;
      if (error.response?.data) {
        const errorData = error.response.data as ErrorResponse;
        errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Đặt lại mật khẩu thất bại. Vui lòng thử lại.";
      } else {
        errorMessage = error.message || "Đặt lại mật khẩu thất bại. Vui lòng thử lại.";
      }
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // If user is authenticated, don't show the form
  // if (isAuthenticated) {
  //   return (
  //     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85A3F] mx-auto"></div>
  //         <p className="text-gray-600 mt-4">Đang chuyển hướng...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      {/* Left Column - Reset Password Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-2">
              Đặt lại
            </h1>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              mật khẩu
            </h2>
            <p className="text-gray-600 text-lg">
              Nhập email và mã OTP để đặt lại mật khẩu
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
                  disabled={otpSent}
                  className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-2 ml-1">{errors.email}</p>
                )}
              </div>

              {otpSent && (
                <>
                  <div>
                    <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                      Mã OTP
                    </label>
                    <input
                      type="text"
                      id="otp"
                      name="otp"
                      placeholder="Nhập mã OTP"
                      value={formData.otp}
                      onChange={handleChange}
                      maxLength={6}
                      className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.otp ? 'border-red-500' : ''}`}
                    />
                    {errors.otp && (
                      <p className="text-red-500 text-sm mt-2 ml-1">{errors.otp}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Mật khẩu mới
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      placeholder="Nhập mật khẩu mới"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.newPassword ? 'border-red-500' : ''}`}
                    />
                    {errors.newPassword && (
                      <p className="text-red-500 text-sm mt-2 ml-1">{errors.newPassword}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                      Xác nhận mật khẩu
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      placeholder="Xác nhận mật khẩu"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full bg-transparent border-2 border-gray-300 focus:border-[#C85A3F] focus:ring-0 rounded-xl px-4 py-3 text-lg placeholder-gray-500 transition-colors duration-200 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    />
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-2 ml-1">{errors.confirmPassword}</p>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    Gửi lại mã OTP?{" "}
                    <a
                      href="#"
                      onClick={canResend ? handleSendOtp : undefined}
                      className={`${
                        canResend
                          ? "text-[#C85A3F] hover:text-[#A64A39] hover:underline"
                          : "text-gray-400 cursor-not-allowed"
                      } font-medium transition-colors duration-200`}
                    >
                      Gửi lại
                    </a>{" "}
                    {countdown > 0 && `(${countdown}s)`}
                  </p>
                </>
              )}
            </div>

            {apiError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm text-center">{apiError}</p>
              </div>
            )}

            {!otpSent ? (
              <button
                type="button"
                disabled={isLoading}
                onClick={() =>
                  handleSendOtp({
                    preventDefault: () => {},
                  } as React.MouseEvent<HTMLAnchorElement>)
                }
                className="w-full bg-[#C85A3F] hover:bg-[#A64A39] text-white font-semibold py-4 px-6 rounded-xl text-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Đang xử lý...</span>
                  </div>
                ) : (
                  "Gửi OTP"
                )}
              </button>
            ) : (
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
                  "Đặt lại mật khẩu"
                )}
              </button>
            )}

            {!isAuthenticated && (
              <div className="text-center pt-6 border-t border-gray-200">
                <p className="text-gray-600">
                  Quay lại{" "}
                  <Link
                    href="/auth/login"
                    className="text-[#C85A3F] hover:text-[#A64A39] font-semibold transition-colors duration-200 hover:underline"
                  >
                    Đăng nhập
                  </Link>
                </p>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Right Column - Logo */}
      <RightColumn />

      {/* Mobile Logo */}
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