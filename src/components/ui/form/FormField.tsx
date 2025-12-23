import React from 'react';
import { Field, ErrorMessage, FieldProps } from 'formik';
import { clsx } from 'clsx';
import { Eye, EyeOff } from 'lucide-react';

interface FormFieldProps {
  name: string;
  label: string;
  type?: string;
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  showPasswordToggle?: boolean;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  preventLeadingSpace?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  type = 'text',
  inputMode,
  placeholder,
  required = false,
  maxLength,
  showPasswordToggle = false,
  className,
  children,
  disabled = false,
  preventLeadingSpace = false,
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <div className={clsx('space-y-2', className)}>
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
      >
        {label} {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <Field name={name}>
        {({ field, meta, form }: FieldProps) => (
          <div className="relative">
            <input
              {...field}
              value={field.value ?? ''}
              id={name}
              type={showPasswordToggle ? (showPassword ? 'text' : 'password') : type}
              inputMode={inputMode}
              placeholder={placeholder}
              maxLength={maxLength}
              disabled={disabled}
              autoComplete="new-password"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              onInput={(e: React.FormEvent<HTMLInputElement>) => {
                const input = e.currentTarget;

                // Prevent leading spaces if enabled
                if (preventLeadingSpace && input.value && input.value.startsWith(' ')) {
                  input.value = input.value.trimStart();
                  form.setFieldValue(name, input.value);
                }
              }}
              className={clsx(
                'w-full rounded-xl border px-4 py-3 transition-all duration-200',
                'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none',
                'placeholder:text-gray-400 dark:placeholder:text-gray-500',
                'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-75',
                'dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-600',
                'dark:focus:border-blue-400 dark:focus:ring-blue-400/20',
                meta.touched && meta.error
                  ? 'border-red-500 bg-red-50 dark:border-red-400 dark:bg-red-900/20'
                  : 'border-gray-200 hover:border-gray-300 focus:border-blue-500 dark:border-gray-600 dark:hover:border-gray-500 dark:focus:border-blue-400'
              )}
            />

            {showPasswordToggle && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={disabled}
                className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-50 dark:text-gray-500 dark:hover:text-gray-400"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            )}
          </div>
        )}
      </Field>

      <ErrorMessage name={name}>
        {(msg) => (
          <div className="animate-slideIn flex items-center gap-1 text-sm text-red-500 dark:text-red-400">
            <span className="h-1 w-1 rounded-full bg-red-500 dark:bg-red-400"></span>
            {msg}
          </div>
        )}
      </ErrorMessage>

      {children}
    </div>
  );
};
