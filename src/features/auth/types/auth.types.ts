// types/auth.types.ts
import { User as BaseUser, UserRole } from '@/types';

export interface ApiError {
  response?: {
    status: number;
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
  message: string;
}

export interface RegisterUserDTO {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  preferredLang?: string;
}

export interface UpdateProfileDTO {
  firstName?: string;
  lastName?: string;
  preferredLang?: string;
  bio?: string;
}

// Re-export User type from central types
export type User = BaseUser;
export { UserRole };

export interface UserProfile extends BaseUser {
  bio?: string;
  preferredLang: string;
  isEmailVerified: boolean;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
}
