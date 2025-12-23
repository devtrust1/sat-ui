# SAT Frontend - Project Documentation

## Overview

This is a comprehensive SAT preparation platform built with Next.js 15, featuring:

- **Authentication**: Clerk with role-based access (STUDENT, TUTOR, ADMIN)
- **Multi-language Support**: English, Spanish, Hindi, Chinese with next-intl
- **Interactive Whiteboard**: Konva.js-powered drawing with AI step-by-step solutions
- **Memory System**: Auto-save, session management, and progress tracking
- **Bookmark System**: Save and organize lessons, chats, and whiteboards

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Authentication**: Clerk
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: Zustand with persistence
- **Internationalization**: next-intl
- **Canvas/Drawing**: Konva.js + react-konva
- **Icons**: Lucide React
- **HTTP Client**: Axios

## Project Structure

```
sat-frontend/
├── src/
│   ├── app/
│   │   ├── [locale]/                    # Locale-based routing
│   │   │   ├── (auth)/                  # Authentication routes
│   │   │   │   ├── sign-in/             # Sign in page
│   │   │   │   └── sign-up/             # Sign up page
│   │   │   ├── (dashboard)/             # Student dashboard routes
│   │   │   │   ├── dashboard/           # Main dashboard
│   │   │   │   ├── whiteboard/          # Interactive whiteboard
│   │   │   │   ├── memory/              # Memory/session management
│   │   │   │   └── bookmarks/           # Bookmarks page
│   │   │   ├── (admin)/                 # Admin dashboard routes
│   │   │   │   ├── admin/               # Admin overview
│   │   │   │   ├── users/               # User management
│   │   │   │   └── analytics/           # Analytics
│   │   │   ├── layout.tsx               # Locale layout with ClerkProvider
│   │   │   └── page.tsx                 # Landing page
│   │   ├── globals.css                  # Global styles
│   │   └── layout.tsx                   # Root layout
│   ├── components/
│   │   ├── ui/                          # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   └── card.tsx
│   │   ├── layout/                      # Layout components
│   │   │   ├── student-nav.tsx          # Horizontal navigation
│   │   │   └── admin-sidebar.tsx        # Collapsible sidebar
│   │   └── whiteboard/                  # Whiteboard components
│   │       └── whiteboard-canvas.tsx    # Main canvas component
│   ├── store/                           # Zustand stores
│   │   ├── auth-store.ts                # Auth state
│   │   ├── memory-store.ts              # Memory/session state
│   │   ├── bookmark-store.ts            # Bookmarks state
│   │   ├── ui-store.ts                  # UI preferences
│   │   └── whiteboard-store.ts          # Whiteboard state
│   ├── lib/                             # Utilities
│   │   ├── utils.ts                     # Helper functions
│   │   ├── api.ts                       # API client
│   │   └── i18n.ts                      # Internationalization config
│   └── types/                           # TypeScript types
│       └── index.ts                     # Shared types
├── public/
│   └── locales/                         # Translation files
│       ├── en/common.json               # English
│       ├── es/common.json               # Spanish
│       ├── hi/common.json               # Hindi
│       └── zh/common.json               # Chinese
├── middleware.ts                        # Clerk + i18n middleware
├── i18n-config.ts                       # i18n configuration
├── next.config.ts                       # Next.js configuration
├── tailwind.config.js                   # Tailwind configuration
├── components.json                      # shadcn/ui configuration
├── .env.example                         # Environment variables template
└── package.json                         # Dependencies

```

## Key Features

### 1. Authentication & Security

- **Clerk Integration**: Full authentication with Clerk
- **Role-Based Access**: STUDENT, TUTOR, ADMIN roles
- **Protected Routes**: Middleware-based route protection
- **Session Management**: Automatic session timeout and recovery

### 2. Multi-Language Support

- **Supported Languages**: en, es, hi, zh
- **Live Switching**: Change language without page reload
- **SEO Optimized**: Locale-based routing (/en/home, /es/home)
- **Fallback Handling**: Graceful fallback for missing translations

### 3. Role-Based UI

#### Student Dashboard (Horizontal Navigation)

- Clean horizontal nav bar
- Quick action cards (Resume, Practice, Bookmarks)
- Progress visualization
- Recent activity timeline

#### Admin Dashboard (Sidebar Navigation)

- Collapsible sidebar
- User management interface
- System analytics
- Content management tools

### 4. Interactive Whiteboard

- **Drawing Tools**: Pen, highlighter, eraser, shapes
- **Color Picker**: Multiple color presets
- **Undo/Redo**: Full history management
- **Export**: Save as PNG
- **AI Features**: Step-by-step solution playback (placeholder for AI integration)
- **Touch Support**: Works on tablets and touch devices

### 5. Memory System

- **Auto-Save**: Saves every 30 seconds
- **Session Management**: Resume from last point
- **Progress Tracking**: Visual progress indicators
- **Preferences**: Persistent user preferences
- **LocalStorage**: Client-side persistence with Zustand

### 6. Bookmark System

- **Multi-Type**: Bookmark lessons, chats, whiteboards
- **Quick Access**: Grid view with search
- **Categories**: Organized by type
- **Easy Management**: Add/remove with one click

## Environment Variables

Create a `.env.local` file based on `.env.example`:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx

# Clerk URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:5000

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=en

# Session Configuration
NEXT_PUBLIC_SESSION_TIMEOUT=1800000
NEXT_PUBLIC_AUTO_SAVE_INTERVAL=30000
```

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your Clerk credentials

# Run development server
npm run dev
```

### Development

```bash
# Development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## API Integration

The frontend communicates with the backend through the API client in `src/lib/api.ts`:

```typescript
import { api } from '@/lib/api';

// Get user profile
const profile = await api.users.getProfile();

// Create whiteboard
const whiteboard = await api.whiteboards.create({ title: 'My Whiteboard' });

// Get all bookmarks
const bookmarks = await api.bookmarks.getAll();
```

## State Management

### Zustand Stores

```typescript
// Auth Store
import { useAuthStore } from '@/store/auth-store';
const { user, hasRole } = useAuthStore();

// Memory Store (with persistence)
import { useMemoryStore } from '@/store/memory-store';
const { lastPoint, setLastPoint, autoSave } = useMemoryStore();

// Bookmark Store
import { useBookmarkStore } from '@/store/bookmark-store';
const { bookmarks, addBookmark, removeBookmark } = useBookmarkStore();

// UI Store (theme, language)
import { useUIStore } from '@/store/ui-store';
const { theme, setTheme, language, setLanguage } = useUIStore();
```

## Translations

Add translations in `public/locales/{locale}/common.json`:

```json
{
  "nav": {
    "dashboard": "Dashboard",
    "whiteboard": "Whiteboard"
  }
}
```

Use in components:

```typescript
import { useTranslations } from 'next-intl';

function Component() {
  const t = useTranslations();
  return <h1>{t('nav.dashboard')}</h1>;
}
```

## Styling

### Tailwind CSS + shadcn/ui

```bash
# Add new shadcn/ui component
npx shadcn-ui@latest add [component-name]
```

### Custom Utilities

```typescript
import { cn } from '@/lib/utils';

<div className={cn('base-class', condition && 'conditional-class')} />
```

## Route Protection

Routes under `(dashboard)` and `(admin)` are protected by middleware:

```typescript
// middleware.ts
const isProtectedRoute = createRouteMatcher([
  '/(.*)/dashboard(.*)',
  '/(.*)/whiteboard(.*)',
  '/(.*)/memory(.*)',
]);
```

## Testing

```bash
# Run tests (when configured)
npm test

# Run tests in watch mode
npm run test:watch
```

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Variables

Set all environment variables in your hosting platform's dashboard.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Mobile Support

- Fully responsive design
- Touch-optimized whiteboard
- Mobile-friendly navigation

## Performance Optimizations

- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component
- **Lazy Loading**: Dynamic imports for heavy components
- **Persistent State**: LocalStorage caching with Zustand

## Known Issues & Todos

- [ ] AI step-by-step solution animation (placeholder implemented)
- [ ] Real-time collaboration on whiteboard (WebSocket integration needed)
- [ ] Offline mode support
- [ ] Enhanced analytics charts (integrate chart library)
- [ ] Mobile app version

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## Support

For issues or questions:

- Check documentation
- Review backend API documentation
- Test with `.env.example` values

## License

[Your License Here]
