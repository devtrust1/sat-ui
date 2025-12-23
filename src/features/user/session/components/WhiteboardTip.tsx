import { X, Lightbulb } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useUITipsStore } from '../../store/uiTipsStore';

export const WhiteboardTip = () => {
  const t = useTranslations();
  const { hasSeenWhiteboardTip, dismissWhiteboardTip } = useUITipsStore();

  if (hasSeenWhiteboardTip) {
    return null;
  }

  return (
    <div className="mx-auto mb-4 max-w-4xl">
      <div className="relative flex items-start gap-3 rounded-lg border border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50 p-4 shadow-sm dark:border-teal-800 dark:from-teal-950/50 dark:to-cyan-950/50">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-900">
          <Lightbulb size={18} className="text-teal-600 dark:text-teal-400" />
        </div>
        <div className="flex-1 pr-8">
          <p className="text-sm font-medium text-teal-800 dark:text-teal-200">
            {t('sessions.whiteboardTip.title')}
          </p>
          <p className="mt-1 text-sm text-teal-700 dark:text-teal-300">
            {t('sessions.whiteboardTip.description')}
          </p>
        </div>
        <button
          onClick={dismissWhiteboardTip}
          className="absolute top-2 right-2 rounded-full p-1 text-teal-500 transition-colors hover:bg-teal-100 hover:text-teal-700 dark:text-teal-400 dark:hover:bg-teal-900 dark:hover:text-teal-200"
          aria-label={t('common.close')}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
