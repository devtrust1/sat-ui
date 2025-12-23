/**
 * Navigation configuration for the application
 * Defines nav items for different user roles
 */

export interface NavItem {
  id: string;
  labelKey: string; // Translation key
  pathTemplate: string; // Path template (e.g., '/home')
}

/**
 * Student/User navigation items
 * These appear in the bottom navigation bar
 */
export const studentNavItems: NavItem[] = [
  {
    id: 'home',
    labelKey: 'nav.home',
    pathTemplate: '/home',
  },
  {
    id: 'sessions',
    labelKey: 'nav.sessions',
    pathTemplate: '/sessions',
  },
  {
    id: 'bookmarks',
    labelKey: 'nav.bookmarks',
    pathTemplate: '/bookmarks',
  },
  {
    id: 'progress',
    labelKey: 'nav.progress',
    pathTemplate: '/progress',
  },
  {
    id: 'settings',
    labelKey: 'nav.settings',
    pathTemplate: '/settings',
  },
];

/**
 * Admin navigation items
 * These appear in the sidebar for admin users
 */
export const adminNavItems: NavItem[] = [
  {
    id: 'admin',
    labelKey: 'nav.admin',
    pathTemplate: '/admin',
  },
  {
    id: 'users',
    labelKey: 'nav.users',
    pathTemplate: '/admin/users',
  },
  {
    id: 'analytics',
    labelKey: 'nav.analytics',
    pathTemplate: '/admin/analytics',
  },
  {
    id: 'settings',
    labelKey: 'nav.settings',
    pathTemplate: '/admin/settings',
  },
];

/**
 * Get navigation items based on user role
 * @param isAdmin - Whether the user is an admin
 * @returns Navigation items for the user role
 */
export function getNavItemsForRole(isAdmin: boolean): NavItem[] {
  return isAdmin ? adminNavItems : studentNavItems;
}
