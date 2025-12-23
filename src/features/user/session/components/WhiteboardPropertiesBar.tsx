import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Bold, Italic } from 'lucide-react';

interface WhiteboardPropertiesBarProps {
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  fontSize: number;
  disabled: boolean;
  isBold?: boolean;
  isItalic?: boolean;
  onFillColorChange: (color: string) => void;
  onStrokeColorChange: (color: string) => void;
  onStrokeWidthChange: (width: number) => void;
  onFontSizeChange: (size: number) => void;
  onClearAll: () => void;
  onToggleBold?: () => void;
  onToggleItalic?: () => void;
}

export const WhiteboardPropertiesBar: React.FC<WhiteboardPropertiesBarProps> = ({
  fillColor,
  strokeColor,
  strokeWidth,
  fontSize,
  disabled,
  isBold = false,
  isItalic = false,
  onFillColorChange,
  onStrokeColorChange,
  onStrokeWidthChange,
  onFontSizeChange,
  onClearAll,
  onToggleBold,
  onToggleItalic,
}) => {
  const t = useTranslations();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleClearAllClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmClear = () => {
    setShowConfirmDialog(false);
    onClearAll();
  };

  const handleCancelClear = () => {
    setShowConfirmDialog(false);
  };

  return (
    <>
      <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('whiteboard.properties.labels.fill')}
            </label>
            <input
              type="color"
              value={fillColor}
              onChange={(e) => onFillColorChange(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              disabled={disabled}
              title={t('whiteboard.properties.fillColor')}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {t('whiteboard.properties.labels.stroke')}
            </label>
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => onStrokeColorChange(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              disabled={disabled}
              title={t('whiteboard.properties.strokeColor')}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label className="hidden text-xs font-medium text-gray-600 sm:block dark:text-gray-400">
              {t('whiteboard.properties.labels.width')}
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={strokeWidth}
              onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
              className="w-16 sm:w-20"
              disabled={disabled}
              title={t('whiteboard.properties.strokeWidth')}
            />
            <span className="text-xs text-gray-600 dark:text-gray-400">{strokeWidth}px</span>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="hidden text-xs font-medium text-gray-600 sm:block dark:text-gray-400">
              {t('whiteboard.properties.labels.font')}
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={fontSize}
              onChange={(e) => onFontSizeChange(Number(e.target.value))}
              className="w-16 sm:w-20"
              disabled={disabled}
              title={t('whiteboard.properties.fontSize')}
            />
            <span className="text-xs text-gray-600 dark:text-gray-400">{fontSize}px</span>
          </div>

          {/* Text Formatting Buttons */}
          <div className="flex items-center gap-1 border-l border-gray-300 pl-3 dark:border-gray-600">
            <button
              onClick={onToggleBold}
              className={`rounded p-1.5 transition-colors ${
                isBold
                  ? 'bg-teal-500 text-white'
                  : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700'
              } disabled:opacity-50`}
              disabled={disabled}
              type="button"
              title="Bold text"
            >
              <Bold size={16} />
            </button>
            <button
              onClick={onToggleItalic}
              className={`rounded p-1.5 transition-colors ${
                isItalic
                  ? 'bg-teal-500 text-white'
                  : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700'
              } disabled:opacity-50`}
              disabled={disabled}
              type="button"
              title="Italic text"
            >
              <Italic size={16} />
            </button>
          </div>

          <button
            onClick={handleClearAllClick}
            className="ml-auto rounded bg-red-500 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50 sm:px-3"
            disabled={disabled}
            type="button"
            title={t('whiteboard.clearAll')}
          >
            {t('whiteboard.clearAll')}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={showConfirmDialog}
        title={t('whiteboard.confirmClearAll')}
        confirmText={t('whiteboard.clearAll')}
        cancelText={t('common.cancel')}
        onConfirm={handleConfirmClear}
        onCancel={handleCancelClear}
      />
    </>
  );
};
