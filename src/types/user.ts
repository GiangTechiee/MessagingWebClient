export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface UpdateUserDto {
  username?: string;
  fullname?: string;
  avatar?: string;
  background?: string;
}

export interface UserResponseDto {
  userId: string;
  username: string;
  email: string;
  fullname: string;
  role: UserRole;
  isActive: boolean;
  avatar?: string | null;
  background?: string | null;
}