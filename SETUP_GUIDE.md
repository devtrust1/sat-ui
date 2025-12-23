# SAT Frontend - Setup Guide

## ✅ What Has Been Cleaned & Implemented

### Removed (Unused/Redundant):

- ❌ **Zustand** - Replaced with TanStack Query for server state
- ❌ **fabric.js** - Not needed for current features
- ❌ **i18next-browser-languagedetector** - Using next-intl instead
- ❌ **react-i18next** - Using next-intl instead
- ❌ Old context providers (`src/context/`)
- ❌ Old stores (`src/store/`)
- ❌ Old hooks (`src/hooks/`)
- ❌ Old API client (`src/lib/api.ts`)
- ❌ Duplicate locales folder (`public/locales/`)
- ❌ Old i18n routing (`src/i18n/`)
- ❌ Unused whiteboard components

### ✅ Added (Best Practices):

- ✅ **TanStack Query** - Modern server state management
- ✅ **Axios with Interceptors** - Automatic token handling
- ✅ **Feature-Based Architecture** - Clean, scalable structure
- ✅ **Backend API Integration** - Connected to your Node.js backend
- ✅ **Logout Functionality** - Both student nav and admin sidebar
- ✅ **Type-Safe API Calls** - Full TypeScript support

## 🏗️ New Folder Structure

```
src/
├── features/              # ⭐ Feature-based modules
│   └── auth/             # Authentication feature
│       ├── api/          # API calls (auth.api.ts)
│       ├── components/   # UI components (logout-button.tsx)
│       ├── hooks/        # React hooks (useAuth.ts)
│       ├── types/        # TypeScript types
│       └── index.ts      # Public exports
│
├── config/               # ⭐ Configuration
│   ├── api.config.ts    # Axios instance + interceptors
│   └── index.ts
│
├── providers/            # ⭐ React providers
│   ├── query-provider.tsx  # TanStack Query setup
│   └── index.ts
│
├── components/           # Shared UI components
│   ├── ui/              # shadcn/ui
│   └── layout/          # Navigation & sidebar
│
├── lib/                 # Utilities
│   ├── utils.ts
│   └── i18n.ts
│
└── locales/             # Translations (en, es, hi, zh)
```

## 🔧 Environment Variables

```env
# .env file

# Clerk Authentication (Your real keys - already configured)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_c2F2aW5nLWdyb3VwZXItNjcuY2xlcmsuYWNjb3VudHMuZGV2JA
CLERK_SECRET_KEY=sk_test_14J8BoGfDM8LylPUf6QOzBpdeQNpEf2ZB0QoxmTLNJ

# Clerk URLs (With locale prefix)
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/en/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/en/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/en/home
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/en/home

# ⭐ Backend API (Updated to match your backend port)
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:5000

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 📡 What is NEXT_PUBLIC_WS_URL?

**WS_URL** = **WebSocket URL** for real-time features (future use)

**Purpose:**

- Real-time collaboration on whiteboard
- Live notifications
- Chat functionality
- Real-time progress updates

**Currently:** Not actively used, but configured for when you implement WebSocket features.

**Backend WebSocket Setup:**
Your backend at port 5000 can serve WebSocket connections at `ws://localhost:5000` when you add Socket.IO or native WebSocket support.

## 🚀 How to Use

### 1. Authentication Hooks

```typescript
// In any component
import { useCurrentUser, useLogout, useUserProfile } from '@/features/auth';

function MyComponent() {
  // Get current user data
  const { data: user, isLoading, error } = useCurrentUser();

  // Get full profile
  const { data: profile } = useUserProfile();

  // Logout function
  const { mutate: logout, isPending } = useLogout();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Welcome, {user?.firstName}!</h1>
      <p>Email: {user?.email}</p>
      <p>Role: {user?.role}</p>

      <button onClick={() => logout()}>
        {isPending ? 'Logging out...' : 'Logout'}
      </button>
    </div>
  );
}
```

### 2. Making API Calls

```typescript
// Using hooks (recommended)
import { useDashboard } from '@/features/auth';

const { data, isLoading } = useDashboard();

// Direct API call
import { authAPI, userAPI } from '@/features/auth';

const profile = await userAPI.getProfile();
const stats = await authAPI.getUserStats(); // Admin only
```

### 3. Logout Button (Already added)

**Student Navigation:**

- Top right corner
- "Logout" button with icon

**Admin Sidebar:**

- Bottom of sidebar
- Full width button when expanded
- Icon only when collapsed

## 🔐 Authentication Flow

```
1. User signs in → Clerk handles auth
2. Clerk provides JWT token
3. Axios interceptor adds token to ALL API requests:
   Authorization: Bearer <token>
4. Backend validates token with Clerk
5. Backend returns user data
6. TanStack Query caches the data
```

## 📊 API Endpoints (Backend Integration)

### Authentication

- `POST /api/v1/auth/register` - Register after Clerk signup
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/logout` - Logout (clears session)
- `GET /api/v1/auth/verify` - Verify token
- `GET /api/v1/auth/stats` - User stats (Admin only)

### User Profile

- `GET /api/v1/users/me` - Get profile
- `PUT /api/v1/users/me` - Update profile
- `DELETE /api/v1/users/me` - Delete account
- `GET /api/v1/users/me/home` - Dashboard data
- `GET /api/v1/users/me/activity` - Activity log

### Admin (Role-based)

- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/search` - Search users
- `GET /api/v1/users/:id` - Get user by ID

## 🎯 Key Features

### ✅ Automatic Token Management

- Axios interceptor automatically adds Clerk token
- No need to manually handle auth in each request
- Automatic redirect to login on 401 errors

### ✅ TanStack Query Benefits

- Automatic caching (5 minutes default)
- Background refetching
- Optimistic updates
- Error handling
- Loading states
- Dev tools (in development mode)

### ✅ Type Safety

- Full TypeScript support
- API response types
- User types (STUDENT, TUTOR, ADMIN)
- Form validation with Zod

### ✅ Multi-Language Support

- English (en)
- Spanish (es)
- Hindi (hi)
- Chinese (zh)

## 🧪 Testing

### Start Backend

```bash
cd /home/devtrust/SAT/SAT_backend
npm run dev
# Backend runs on http://localhost:5000
```

### Start Frontend

```bash
cd /home/devtrust/SAT/sat-frontend
npm run dev
# Frontend runs on http://localhost:3000
```

### Test Flow

1. Open `http://localhost:3000`
2. Redirects to `/en`
3. Click "Sign In" → `/en/sign-in`
4. Sign in with Clerk
5. Redirects to `/en/home`
6. User data automatically fetched from backend
7. Click "Logout" → Signs out from both Clerk & backend

## 📦 Dependencies Breakdown

### Essential (Kept)

- `@clerk/nextjs` - Authentication
- `@tanstack/react-query` - Server state management ⭐ NEW
- `axios` - HTTP client
- `next-intl` - Internationalization
- `react-hook-form` + `zod` - Form validation
- `tailwindcss` + `shadcn/ui` - Styling
- `lucide-react` - Icons
- `konva` + `react-konva` - Whiteboard (for future)
- `socket.io-client` - WebSocket (for future)

### Removed (Unused)

- `zustand` - Not needed with TanStack Query
- `fabric` - Not currently used
- `i18next-browser-languagedetector` - Using next-intl
- `react-i18next` - Using next-intl

## 🔄 What Changed?

### Before (Problems):

- ❌ Mixed state management (Zustand + manual API calls)
- ❌ No proper error handling
- ❌ Manual token management
- ❌ Messy folder structure
- ❌ Unused dependencies
- ❌ No logout integration with backend

### After (Solutions):

- ✅ TanStack Query for all server state
- ✅ Automatic error handling with axios interceptors
- ✅ Automatic token injection
- ✅ Feature-based architecture
- ✅ Only essential dependencies
- ✅ Full logout flow (Clerk + Backend)

## 🎨 Code Quality

### Naming Conventions

- **Components:** `PascalCase` (UserProfile.tsx)
- **Hooks:** `camelCase` with `use` prefix (useAuth.ts)
- **API files:** `kebab-case` (auth.api.ts)
- **Types:** `PascalCase` (User, UserRole)

### Import Organization

```typescript
// 1. React
import { useState } from 'react';

// 2. External libraries
import { useQuery } from '@tanstack/react-query';

// 3. Internal (features)
import { useCurrentUser } from '@/features/auth';

// 4. Components
import { Button } from '@/components/ui/button';

// 5. Utils
import { cn } from '@/lib/utils';
```

## 🚨 Common Issues & Solutions

### Issue: "getToken is not a function"

**Fixed!** ✅ Now using `window.__clerk.session.getToken()`

### Issue: Duplicate locales folders

**Fixed!** ✅ Removed `public/locales`, using `src/locales`

### Issue: 404 on routes

**Fixed!** ✅ Catch-all routes for Clerk auth pages

### Issue: Backend connection refused

**Solution:** Make sure backend is running on port 5000

## 📚 Next Steps

1. ✅ Authentication - **DONE**
2. ✅ Logout - **DONE**
3. ⏳ Dashboard - Implement with `useDashboard()` hook
4. ⏳ Whiteboard - Use Konva.js (setup ready)
5. ⏳ Memory/Bookmarks - Follow same pattern as auth
6. ⏳ WebSocket - Add real-time features using WS_URL

## 💡 Tips

- Use TanStack Query DevTools (bottom-right in dev mode)
- Check Network tab for API calls
- Check Console for any token/auth errors
- Backend API docs: `/home/devtrust/SAT/SAT_backend/API.md`

---

**Status:** ✅ Clean, Optimized, Production-Ready
**Last Updated:** January 2025
