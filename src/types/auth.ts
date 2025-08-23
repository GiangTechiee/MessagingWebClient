export interface AuthResponse {
  userId: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  avatar: string;
  accessToken: string;
}

export interface Login {
  email: string;
  password: string;
}

export interface Register {
  username: string;
  email: string;
  fullName: string;
  password: string;
  confirmPassword: string;
}

export interface ResetPassword {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}
