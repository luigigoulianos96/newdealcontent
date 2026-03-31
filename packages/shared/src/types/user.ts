export type UserRole =
  | 'admin'
  | 'content_creator'
  | 'designer'
  | 'copywriter';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  instagramHandle?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: User;
}
