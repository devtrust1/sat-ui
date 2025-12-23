import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { passwordRequirements } from '@/lib/validationSchemas';

interface PasswordRequirementsProps {
  password: string;
  className?: string;
}

export const PasswordRequirements: React.FC<PasswordRequirementsProps> = ({
  password,
  className,
}) => {
  return (
    <div className={clsx('rounded-xl border bg-gray-50 p-4', className)}>
      <p className="mb-3 text-sm font-semibold text-gray-700">Password must contain:</p>
      <ul className="space-y-2">
        {passwordRequirements.map((requirement) => {
          const isValid = requirement.test(password);
          return (
            <li key={requirement.id} className="flex items-center gap-2 text-sm">
              <div
                className={clsx(
                  'transition-all duration-300',
                  isValid ? 'text-green-600' : 'text-gray-400'
                )}
              >
                {isValid ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              </div>
              <span
                className={clsx(
                  'transition-colors duration-300',
                  isValid ? 'text-green-700' : 'text-gray-600'
                )}
              >
                {requirement.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
