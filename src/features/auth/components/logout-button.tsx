'use client';

import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'sonner';

interface LogoutButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  showIcon?: boolean;
  showText?: boolean;
  className?: string;
  confirmMessage?: string;
}

export function LogoutButton({
  variant = 'ghost',
  size = 'default',
  showIcon = true,
  showText = true,
  className,
  confirmMessage = 'Are you sure you want to logout?',
}: LogoutButtonProps) {
  const { logout } = useAuth();

  const handleLogout = async () => {
    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      await logout.mutateAsync(); // Use mutateAsync for better error handling
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Logout failed. Please try again.');
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleLogout}
      disabled={logout.isPending}
      className={className}
    >
      {showIcon && <LogOut className={showText ? 'mr-2 h-4 w-4' : 'h-4 w-4'} />}
      {showText && (logout.isPending ? 'Logging out...' : 'Logout')}
    </Button>
  );
}
