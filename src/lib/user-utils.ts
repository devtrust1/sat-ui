import { UserResource } from '@clerk/types';

/**
 * User utility functions for extracting and formatting user information
 */

/**
 * Get user initials from Clerk user object
 * @param user - Clerk user object
 * @returns User initials (e.g., "JD" for John Doe)
 */
export function getUserInitials(user: UserResource | null | undefined): string {
  if (!user) return 'U';

  if (user.firstName && user.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }

  if (user.firstName) {
    return user.firstName[0].toUpperCase();
  }

  if (user.emailAddresses?.[0]?.emailAddress) {
    return user.emailAddresses[0].emailAddress[0].toUpperCase();
  }

  return 'U';
}

/**
 * Get user display name from Clerk user object
 * @param user - Clerk user object
 * @returns User's full name, first name, or email username
 */
export function getUserDisplayName(user: UserResource | null | undefined): string {
  if (!user) return 'User';

  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }

  if (user.firstName) {
    return user.firstName;
  }

  if (user.emailAddresses?.[0]?.emailAddress) {
    return user.emailAddresses[0].emailAddress.split('@')[0];
  }

  return 'User';
}

/**
 * Get user role from Clerk public metadata
 * @param user - Clerk user object
 * @returns User role (e.g., "STUDENT", "ADMIN")
 */
export function getUserRole(user: UserResource | null | undefined): string {
  if (!user) return 'STUDENT';
  return (user.publicMetadata?.role as string) || 'STUDENT';
}

/**
 * Get user email address
 * @param user - Clerk user object
 * @returns User's primary email address
 */
export function getUserEmail(user: UserResource | null | undefined): string {
  if (!user) return '';
  return user.emailAddresses?.[0]?.emailAddress || '';
}

/**
 * Format user role for display
 * @param role - User role string
 * @returns Formatted role string
 */
export function formatUserRole(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}
