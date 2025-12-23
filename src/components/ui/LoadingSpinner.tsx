// components/ui/LoadingSpinner.tsx
interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ message = 'Loading...', size = 'md' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className={`border-primary animate-spin rounded-full border-solid border-t-transparent ${sizeClasses[size]}`}
        />
        {message && <p className="text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}
