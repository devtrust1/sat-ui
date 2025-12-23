import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-[#00B8B8] text-[#00B8B8]-foreground hover:bg-[#00B8B8]/90 dark:bg-cyan-600 dark:hover:bg-cyan-700',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-red-600 dark:hover:bg-red-700',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600',
        ghost:
          'hover:bg-accent hover:text-accent-foreground dark:hover:bg-gray-800 dark:text-gray-200',
        link: 'text-[#00B8B8] underline-offset-4 hover:underline dark:text-cyan-400',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Loading state - shows spinner and disables button */
  loading?: boolean;
  /** Icon to display before text */
  leftIcon?: LucideIcon;
  /** Icon to display after text */
  rightIcon?: LucideIcon;
  /** Custom loading text to show when loading */
  loadingText?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      loadingText,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const iconSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;

    const content = (
      <>
        {loading ? (
          <Loader2 className="animate-spin" size={iconSize} />
        ) : LeftIcon ? (
          <LeftIcon size={iconSize} />
        ) : null}

        {loading && loadingText ? loadingText : children}

        {!loading && RightIcon && <RightIcon size={iconSize} />}
      </>
    );

    if (asChild) {
      return (
        <Slot className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
          {content}
        </Slot>
      );
    }

    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = 'Button';

// Additional utility components that use your existing button
export const LoadingButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ loading, children, loadingText, ...props }, ref) => (
    <Button ref={ref} loading={loading} loadingText={loadingText} {...props}>
      {children}
    </Button>
  )
);
LoadingButton.displayName = 'LoadingButton';

export const IconButton = React.forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'leftIcon' | 'rightIcon'> & {
    icon: LucideIcon;
    'aria-label': string;
  }
>(({ icon: Icon, children, size = 'icon', ...props }, ref) => (
  <Button ref={ref} size={size} {...props}>
    <Icon />
    {children && <span className="sr-only">{children}</span>}
  </Button>
));
IconButton.displayName = 'IconButton';

export { Button, buttonVariants };
