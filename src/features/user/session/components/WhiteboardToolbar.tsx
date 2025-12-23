import React from 'react';
import {
  Image as ImageIcon,
  Video,
  Table2,
  Grid3x3,
  Trash2,
  Copy,
  Send,
  Download,
  Sigma,
  X,
} from 'lucide-react';
import { Tool, TOOLS, MATH_SYMBOLS } from '../constants/whiteboardConstants';
import { useTranslations } from 'next-intl';

interface WhiteboardToolbarProps {
  activeTool: Tool;
  disabled: boolean;
  snapToGrid: boolean;
  hasSelection: boolean;
  showMathPanel: boolean;
  zoom: number;
  isSubmitting: boolean;
  sessionId: string | null;
  onToolChange: (tool: Tool) => void;
  onSnapToGridToggle: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onDownload: () => void;
  onSubmit: () => void;
  onShowImageUpload: () => void;
  onShowVideoUpload: () => void;
  onCreateTable: () => void;
  onToggleMathPanel: () => void;
  onInsertMathSymbol: (symbol: string) => void;
}

export const WhiteboardToolbar: React.FC<WhiteboardToolbarProps> = ({
  activeTool,
  disabled,
  snapToGrid,
  hasSelection,
  showMathPanel,
  // zoom,
  isSubmitting,
  sessionId,
  onToolChange,
  onSnapToGridToggle,
  onDuplicate,
  onDelete,
  // onZoomIn,
  // onZoomOut,
  // onResetZoom,
  onDownload,
  onSubmit,
  onShowImageUpload,
  onShowVideoUpload,
  onCreateTable,
  onToggleMathPanel,
  onInsertMathSymbol,
}) => {
  const t = useTranslations();
  // Close popup when clicking outside
  React.useEffect(() => {
    if (!showMathPanel) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const mathPanel = document.querySelector('.math-panel');
      const mathButton = document.querySelector('[title="Math Symbols"]');

      if (mathPanel && !mathPanel.contains(target) && mathButton && !mathButton.contains(target)) {
        onToggleMathPanel();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onToggleMathPanel();
      }
    };

    // Prevent background scroll when popup is open
    document.body.style.overflow = 'hidden';

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showMathPanel, onToggleMathPanel]);

  return (
    <div className="flex-shrink-0 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white px-4 py-2.5 shadow-sm dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left side - Tools Groups */}
        <div className="flex w-full items-center justify-between gap-3">
          {/* Drawing Tools */}
          <div className="flex items-center justify-between gap-1 rounded-lg bg-white/80 p-1 shadow-sm dark:bg-gray-800/50">
            {TOOLS.map((tool) => (
              <button
                key={tool.name}
                onClick={() => onToolChange(tool.name as Tool)}
                className={`group relative rounded-md p-2.5 transition-all ${
                  activeTool === tool.name
                    ? 'bg-teal-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
                title={t(`whiteboard.tools.tooltips.${tool.name}`)}
                disabled={disabled}
                type="button"
              >
                <tool.icon size={20} />
                {/* Active indicator */}
                {activeTool === tool.name && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-teal-300"></span>
                )}
              </button>
            ))}
          </div>

          {/* Insert Tools */}
          <div className="flex items-center gap-1 rounded-lg bg-white/80 p-1 shadow-sm dark:bg-gray-800/50">
            <button
              onClick={onShowImageUpload}
              className="rounded-md p-2.5 text-gray-600 transition-all hover:bg-blue-50 hover:text-blue-600 dark:text-gray-300 dark:hover:bg-blue-900/20 dark:hover:text-blue-400"
              title={t('whiteboard.tools.tooltips.uploadImage')}
              disabled={disabled}
              type="button"
            >
              <ImageIcon size={20} />
            </button>
            <button
              onClick={onShowVideoUpload}
              className="rounded-md p-2.5 text-gray-600 transition-all hover:bg-purple-50 hover:text-purple-600 dark:text-gray-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
              title={t('whiteboard.tools.tooltips.uploadVideo')}
              disabled={disabled}
              type="button"
            >
              <Video size={20} />
            </button>
            <button
              onClick={onCreateTable}
              className="rounded-md p-2.5 text-gray-600 transition-all hover:bg-orange-50 hover:text-orange-600 dark:text-gray-300 dark:hover:bg-orange-900/20 dark:hover:text-orange-400"
              title={t('whiteboard.tools.tooltips.insertTable')}
              disabled={disabled}
              type="button"
            >
              <Table2 size={20} />
            </button>
            <div className="relative">
              <button
                onClick={onToggleMathPanel}
                className={`rounded-md p-2.5 transition-all ${
                  showMathPanel
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 dark:text-gray-300 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-400'
                }`}
                title={t('whiteboard.tools.tooltips.mathSymbols')}
                disabled={disabled}
                type="button"
              >
                <Sigma size={20} />
              </button>

              {/* Math Symbols Panel - Positioned to the right */}
              {showMathPanel && (
                <div className="math-panel fixed right-4 bottom-20 z-[9999] max-h-[60vh] w-80 overflow-y-auto rounded-lg border border-gray-300 bg-white p-4 shadow-2xl dark:border-gray-600 dark:bg-gray-800">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900 sm:text-base dark:text-gray-100">
                      {t('whiteboard.mathPanel.title')}
                    </h3>
                    <button
                      onClick={onToggleMathPanel}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                      type="button"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {Object.entries(MATH_SYMBOLS).map(([category, symbols]) => (
                    <div key={category} className="mb-3">
                      <div className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                        {t(`whiteboard.mathPanel.categories.${category}`)}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {symbols.map((symbol) => (
                          <button
                            key={symbol}
                            onClick={() => onInsertMathSymbol(symbol)}
                            className="rounded border border-gray-200 px-2.5 py-1 text-base transition-colors hover:bg-teal-50 sm:px-3 sm:text-lg dark:border-gray-600 dark:hover:bg-teal-900/20"
                            type="button"
                          >
                            {symbol}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Edit Actions */}
          <div className="flex items-center gap-1 rounded-lg bg-white/80 p-1 shadow-sm dark:bg-gray-800/50">
            <button
              onClick={onSnapToGridToggle}
              className={`rounded-md p-2.5 transition-all ${
                snapToGrid
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-gray-600 hover:bg-cyan-50 hover:text-cyan-600 dark:text-gray-300 dark:hover:bg-cyan-900/20 dark:hover:text-cyan-400'
              }`}
              title={t('whiteboard.tools.tooltips.snapToGrid')}
              disabled={disabled}
              type="button"
            >
              <Grid3x3 size={20} />
            </button>
            <button
              onClick={onDuplicate}
              className="rounded-md p-2.5 text-gray-600 transition-all hover:bg-green-50 hover:text-green-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-green-900/20 dark:hover:text-green-400"
              title={t('whiteboard.tools.tooltips.duplicateSelected')}
              disabled={disabled || !hasSelection}
              type="button"
            >
              <Copy size={20} />
            </button>
            <button
              onClick={onDelete}
              className="rounded-md p-2.5 text-gray-600 transition-all hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              title={t('whiteboard.tools.tooltips.deleteSelected')}
              disabled={disabled || !hasSelection}
              type="button"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* Right side - Export & Submit */}
        <div className="flex items-center gap-2">
          <button
            onClick={onDownload}
            className="rounded-lg bg-white/80 p-2.5 text-gray-600 shadow-sm transition-all hover:bg-gray-50 hover:text-gray-900 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100"
            title={t('whiteboard.tools.tooltips.downloadPNG')}
            type="button"
          >
            <Download size={20} />
          </button>
          <button
            onClick={onSubmit}
            disabled={!sessionId || isSubmitting || disabled}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-teal-500 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-teal-600 hover:to-teal-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            title={t('whiteboard.tools.tooltips.submitToAI')}
            type="button"
          >
            {isSubmitting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {t('whiteboard.submitButton.submitting')}
              </>
            ) : (
              <>
                <Send size={16} />
                {t('whiteboard.submitButton.submitToAI')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
