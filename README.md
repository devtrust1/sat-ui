# SAT Prep Platform - Frontend

A modern, full-featured SAT preparation platform with AI-powered tutoring, interactive whiteboard, and personalized learning management.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

### Core Functionality

- ✅ **Secure Authentication** - Clerk integration with role-based access control
- ✅ **Multi-Language Support** - English, Spanish, Hindi, Chinese with live switching
- ✅ **Interactive Whiteboard** - Drawing tools with AI step-by-step solutions
- ✅ **Memory System** - Auto-save, session management, progress tracking
- ✅ **Bookmark Management** - Save and organize learning resources
- ✅ **Role-Based UI** - Different dashboards for Students and Admins
- ✅ **Dark Mode** - System-aware theme switching
- ✅ **Responsive Design** - Mobile-first, works on all devices

### User Roles

- **STUDENT**: Access to dashboard, whiteboard, practice, memory, and bookmarks
- **TUTOR**: Extended access to tutoring tools
- **ADMIN**: Full system access with user management and analytics

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Authentication**: [Clerk](https://clerk.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Internationalization**: [next-intl](https://next-intl-docs.vercel.app/)
- **Canvas**: [Konva.js](https://konvajs.org/) + [react-konva](https://github.com/konvajs/react-konva)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Clerk account ([Sign up](https://clerk.com/))

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Add your Clerk credentials to .env.local
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
# CLERK_SECRET_KEY=sk_test_xxxxx

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

```bash
npm run dev      # Start development server with Turbopack
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Project Structure

```
sat-frontend/
├── src/
│   ├── app/[locale]/          # Locale-based routing
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Student dashboard
│   │   └── (admin)/           # Admin dashboard
│   ├── components/            # React components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Navigation components
│   │   └── whiteboard/        # Whiteboard components
│   ├── store/                 # Zustand state stores
│   ├── lib/                   # Utilities and API client
│   └── types/                 # TypeScript types
├── public/
│   └── locales/               # Translation files
├── middleware.ts              # Clerk + i18n middleware
└── ...config files
```

## Configuration

### Environment Variables

Create `.env.local` with the following variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/home
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/home

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:5000

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=en
NEXT_PUBLIC_SESSION_TIMEOUT=1800000
NEXT_PUBLIC_AUTO_SAVE_INTERVAL=30000
```

### Supported Languages

- 🇺🇸 English (en)
- 🇪🇸 Spanish (es)
- 🇮🇳 Hindi (hi)
- 🇨🇳 Chinese (zh)

Add more languages by creating translation files in `public/locales/{locale}/common.json`.

## Features Documentation

### Authentication

- Sign in/sign up with Clerk
- Social authentication (Google, Microsoft)
- Role-based access control
- Protected routes via middleware

### Student Dashboard

- **Horizontal Navigation**: Clean, modern navigation bar
- **Quick Actions**: Resume session, start practice, view bookmarks
- **Progress Tracking**: Visual progress indicators
- **Recent Activity**: Timeline of user actions

### Admin Dashboard

- **Collapsible Sidebar**: Space-efficient navigation
- **User Management**: View and manage users
- **Analytics**: System metrics and insights
- **Content Management**: Manage learning content

### Interactive Whiteboard

- Drawing tools (pen, highlighter, eraser)
- Color picker with presets
- Adjustable brush sizes
- Undo/redo functionality
- Export to PNG
- AI step-by-step solution playback (placeholder for AI integration)

### Memory System

- Auto-save every 30 seconds
- Resume from last point
- Session history
- Progress visualization
- LocalStorage persistence

### Bookmark System

- Bookmark lessons, chats, whiteboards
- Categorized by type
- Quick access grid view
- One-click add/remove

## API Integration

The frontend connects to the backend API:

```typescript
import { api } from '@/lib/api';

// Example: Get user profile
const profile = await api.users.getProfile();

// Example: Create whiteboard
const whiteboard = await api.whiteboards.create({
  title: 'My Whiteboard',
  content: { objects: [] },
});
```

## State Management

Using Zustand for global state:

```typescript
// Auth state
import { useAuthStore } from '@/store/auth-store';
const { user, hasRole } = useAuthStore();

// Memory state with persistence
import { useMemoryStore } from '@/store/memory-store';
const { lastPoint, setLastPoint } = useMemoryStore();

// Bookmark state
import { useBookmarkStore } from '@/store/bookmark-store';
const { bookmarks, addBookmark } = useBookmarkStore();
```

## Internationalization

```typescript
import { useTranslations } from 'next-intl';

function Component() {
  const t = useTranslations();
  return <h1>{t('nav.dashboard')}</h1>;
}
```

## Deployment

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Other Platforms

- **Netlify**: Works with Next.js
- **AWS Amplify**: Full Next.js support
- **Docker**: Can be containerized

## Browser Support

| Browser | Supported |
| ------- | --------- |
| Chrome  | ✅ Latest |
| Firefox | ✅ Latest |
| Safari  | ✅ Latest |
| Edge    | ✅ Latest |

## Documentation

- [Full Documentation](./CLAUDE.md)
- [Backend API](../SAT_backend/README.md)
- [Clerk Documentation](https://clerk.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)

## License

MIT License

## Support

For questions or issues:

- Open an issue on GitHub
- Check documentation
- Review example code

---

Built with ❤️ using Next.js and TypeScript
