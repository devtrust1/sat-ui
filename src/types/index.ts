// User Types
export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  preferredLang: string;
  createdAt: string;
  updatedAt: string;
}

// Session Types
export interface Session {
  id: string;
  userId: string;
  data?: any;
  lastPoint?: string;
  createdAt: string;
  updatedAt: string;
}

// Whiteboard Types
export interface Whiteboard {
  id: string;
  userId: string;
  title: string;
  content: WhiteboardContent;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WhiteboardContent {
  objects: any[];
  steps?: WhiteboardStep[];
  background?: string;
}

export interface WhiteboardStep {
  id: string;
  timestamp: number;
  action: string;
  data: any;
}

// Memory Types
export enum MemoryType {
  PROGRESS = 'PROGRESS',
  PREFERENCE = 'PREFERENCE',
  BOOKMARK = 'BOOKMARK',
  SESSION = 'SESSION',
}

export interface Memory {
  id: string;
  userId: string;
  type: MemoryType;
  title: string;
  content: any;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

// Bookmark Types
export interface Bookmark {
  id: string;
  userId: string;
  type: 'lesson' | 'chat' | 'whiteboard';
  resourceId: string;
  title: string;
  createdAt: string;
}

// UI Types
export interface NavItem {
  title: string;
  href: string;
  icon?: any;
  disabled?: boolean;
  external?: boolean;
  label?: string;
}

export interface SidebarNavItem extends NavItem {
  items?: SidebarNavItem[];
}

// API Response Types - imported from api.config
export type {
  APIResponse,
  APIError,
  APIValidationError,
  PaginatedResponse,
} from '@/config/api.config';

// Theme Types
export type Theme = 'light' | 'dark' | 'system';

// Language Types - imported from locales config
export type { Locale as Language } from '@/config/locales';
