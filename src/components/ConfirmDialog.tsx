'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const t = useTranslations();

  const dialogTitle = title || t('common.areYouSure');
  const dialogDescription = description || t('common.actionCannotBeUndone');
  const dialogConfirmText = confirmText || t('common.delete');
  const dialogCancelText = cancelText || t('common.cancel');
  return (
    <Dialog.Root open={open} onOpenChange={(val) => !val && onCancel()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                className="fixed top-1/2 left-1/2 z-50 w-[90%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800 dark:shadow-2xl"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <div className="mb-3 flex items-start justify-between">
                  <Dialog.Title className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                    {dialogTitle}
                  </Dialog.Title>
                  <button
                    onClick={onCancel}
                    className="text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <Dialog.Description className="mb-6 text-gray-600 dark:text-gray-300">
                  {dialogDescription}
                </Dialog.Description>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={onCancel}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    {dialogCancelText}
                  </button>
                  <button
                    onClick={onConfirm}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white transition hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800"
                  >
                    {dialogConfirmText}
                  </button>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
