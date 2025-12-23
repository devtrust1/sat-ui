'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sigma, X, Image as ImageIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useVoiceRecording } from '../hooks/useVoiceRecording';
import type { Message } from '../../types/session.types';
import { useSessionOperations } from '../hooks/useSessionOperations';
import { useSession } from '@/context/SessionContext';
import { getFormattedTimestamp } from '@/lib/dateUtils';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

// Common math symbols for quick insertion - labelKey maps to translation keys
const MATH_SYMBOLS = [
  { symbol: 'π', labelKey: 'pi', latex: '\\pi' },
  { symbol: '√', labelKey: 'squareRoot', latex: '\\sqrt{}' },
  { symbol: '∞', labelKey: 'infinity', latex: '\\infty' },
  { symbol: '±', labelKey: 'plusMinus', latex: '\\pm' },
  { symbol: '≠', labelKey: 'notEqual', latex: '\\neq' },
  { symbol: '≤', labelKey: 'lessOrEqual', latex: '\\leq' },
  { symbol: '≥', labelKey: 'greaterOrEqual', latex: '\\geq' },
  { symbol: '∑', labelKey: 'sum', latex: '\\sum' },
  { symbol: '∫', labelKey: 'integral', latex: '\\int' },
  { symbol: '°', labelKey: 'degree', latex: '^\\circ' },
  { symbol: '²', labelKey: 'superscript2', latex: '^2' },
  { symbol: '³', labelKey: 'superscript3', latex: '^3' },
  { symbol: '⁴', labelKey: 'superscript4', latex: '^4' },
  { symbol: 'ⁿ', labelKey: 'superscriptN', latex: '^n' },
  { symbol: '½', labelKey: 'oneHalf', latex: '\\frac{1}{2}' },
  { symbol: 'α', labelKey: 'alpha', latex: '\\alpha' },
  { symbol: 'β', labelKey: 'beta', latex: '\\beta' },
  { symbol: 'θ', labelKey: 'theta', latex: '\\theta' },
  { symbol: '△', labelKey: 'triangle', latex: '\\triangle' },
  { symbol: '∠', labelKey: 'angle', latex: '\\angle' },
];

export const ChatInput = () => {
  const t = useTranslations();
  const [inputMessage, setInputMessage] = useState('');
  const [showMathPicker, setShowMathPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    isSessionEnded,
    isAIResponding,
    addMessage,
    pendingWhiteboardData,
    setPendingWhiteboardData,
  } = useSession();
  const { sendMessage, analyzeWhiteboard } = useSessionOperations();

  const { isRecording, resetTranscript, transcript, stopRecording } = useVoiceRecording();

  // ✅ Update input from transcript only while recording
  useEffect(() => {
    if (isRecording && transcript) {
      setInputMessage(transcript);
    }
  }, [isRecording, transcript]);

  // ✅ Auto-resize textarea height
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px';
  }, [inputMessage]);

  const handleSendMessage = async () => {
    // Check if there's text OR pending whiteboard
    const hasText = inputMessage.trim().length > 0;
    const hasWhiteboard = pendingWhiteboardData !== null;

    if ((hasText || hasWhiteboard) && !isAIResponding && !isSessionEnded) {
      const textToSend = inputMessage.trim();

      // If there's a pending whiteboard, send it with the message
      if (hasWhiteboard) {
        // Combine user message with whiteboard text content for AI analysis
        let combinedText = textToSend;
        if (pendingWhiteboardData.textContent) {
          combinedText = textToSend
            ? `${textToSend}\n\n${pendingWhiteboardData.textContent}`
            : pendingWhiteboardData.textContent;
        }

        // Clear input and pending whiteboard before submitting
        setInputMessage('');
        setShowMathPicker(false);
        setPendingWhiteboardData(null);

        if (isRecording) {
          stopRecording();
        }
        resetTranscript();

        // Submit whiteboard with the combined message and user's typed message for display
        analyzeWhiteboard({
          canvasData: pendingWhiteboardData.imageData,
          textContent: combinedText,
          userMessage: textToSend, // Pass user's typed message separately for chat display
        });
      } else {
        // Normal text message without whiteboard
        const newMessage: Message = {
          id: Date.now().toString(),
          text: inputMessage,
          sender: 'user',
          timestamp: getFormattedTimestamp(),
        };

        addMessage(newMessage);
        setInputMessage('');
        setShowMathPicker(false);

        if (isRecording) {
          stopRecording();
        }
        resetTranscript();

        sendMessage(textToSend);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const insertMathSymbol = (symbol: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = inputMessage;

    const before = text.substring(0, start);
    const after = text.substring(end);

    // Insert the actual symbol character directly (no LaTeX wrapping)
    const newText = `${before}${symbol}${after}`;

    setInputMessage(newText);

    // Set cursor position after the inserted symbol
    setTimeout(() => {
      const newCursorPos = start + symbol.length;
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  // Check if input contains math ($ symbols)
  const hasMath = inputMessage.includes('$');

  // Check if send button should be enabled
  const canSend =
    (inputMessage.trim().length > 0 || pendingWhiteboardData !== null) &&
    !isAIResponding &&
    !isSessionEnded;

  return (
    <div className="relative border-t border-gray-200 px-3 py-3 sm:px-6 dark:border-gray-700">
      {/* Pending Whiteboard Preview */}
      {pendingWhiteboardData && (
        <div className="mb-2 overflow-hidden rounded-lg border border-teal-200 bg-teal-50 dark:border-teal-800 dark:bg-teal-900/20">
          <div className="flex items-center justify-between border-b border-teal-200 px-3 py-2 dark:border-teal-800">
            <div className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-300">
              <ImageIcon size={16} />
              <span>{t('chatInput.whiteboardAttached')}</span>
            </div>
            <button
              onClick={() => setPendingWhiteboardData(null)}
              disabled={isAIResponding}
              className="rounded p-1 text-teal-600 transition-colors hover:bg-teal-100 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:text-teal-400 dark:hover:bg-teal-800 dark:hover:text-teal-200"
              title={t('common.cancel')}
            >
              <X size={16} />
            </button>
          </div>
          <div className="p-2">
            <img
              src={pendingWhiteboardData.imageData}
              alt="Whiteboard preview"
              className="max-h-32 w-full rounded border border-teal-200 object-contain dark:border-teal-800"
            />
          </div>
        </div>
      )}

      {/* Math Preview */}
      {hasMath && inputMessage.trim() && (
        <div className="mb-2 max-h-32 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
          <div className="sticky top-0 mb-1 bg-gray-50 text-xs font-medium text-gray-500 dark:bg-gray-900 dark:text-gray-400">
            Preview:
          </div>
          <div className="markdown-content prose prose-sm dark:prose-invert max-w-none text-sm">
            <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]}>
              {inputMessage}
            </ReactMarkdown>
          </div>
        </div>
      )}

      {/* Math Symbol Picker */}
      {showMathPicker && (
        <div className="absolute right-0 bottom-full left-0 mx-3 mb-2 rounded-lg border border-gray-300 bg-white p-4 shadow-xl sm:mx-6 dark:border-gray-600 dark:bg-gray-800">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('whiteboard.mathPanel.title')}
            </h3>
            <button
              onClick={() => setShowMathPicker(false)}
              className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
              title={t('whiteboard.mathPanel.close')}
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {MATH_SYMBOLS.map((item) => {
              const label = t(`whiteboard.mathPanel.symbols.${item.labelKey}`);
              return (
                <button
                  key={item.symbol}
                  onClick={() => insertMathSymbol(item.symbol)}
                  className="flex flex-col items-center justify-center rounded-lg border border-gray-200 p-2 text-lg transition-all hover:border-teal-500 hover:bg-teal-50 dark:border-gray-600 dark:hover:border-teal-500 dark:hover:bg-teal-900/20"
                  title={label}
                  type="button"
                >
                  <span className="text-xl">{item.symbol}</span>
                  <span className="mt-1 text-[9px] text-gray-500 dark:text-gray-400">
                    {label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            💡 {t('whiteboard.mathPanel.tip')}
          </p>
        </div>
      )}

      <div
        className={`flex w-full items-center gap-2 rounded-full px-3 py-2 transition-all duration-300 sm:px-4 sm:py-2.5 ${
          isRecording
            ? 'bg-red-50 ring-2 ring-red-500 dark:bg-red-900/20 dark:ring-red-600'
            : 'bg-gray-100 dark:bg-gray-800'
        }`}
      >
        {/* Math Symbol Picker Button */}
        <button
          onClick={() => setShowMathPicker(!showMathPicker)}
          disabled={isAIResponding || isSessionEnded}
          className={`rounded-full p-2 transition-all duration-300 ${
            showMathPicker
              ? 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400'
              : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          title={t('whiteboard.mathPanel.insertMathSymbol')}
        >
          <Sigma size={18} />
        </button>

        {/* 📝 Input Field */}
        <div className="relative min-w-0 flex-1">
          {inputMessage.trim().length === 0 && (
            <div className="pointer-events-none absolute top-1/2 right-3 left-3 -translate-y-1/2 truncate text-xs text-gray-400 sm:text-sm md:text-base dark:text-gray-500">
              {isSessionEnded
                ? `${t('sessions.sessionEnded')} - ${t('sessions.startNewSession')}`
                : pendingWhiteboardData
                  ? t('chatInput.addMessageOptional')
                  : isRecording
                    ? t('sessions.recordingOrType')
                    : t('sessions.typeQuestion')}
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isAIResponding || isSessionEnded}
            rows={1}
            className="max-h-24 w-full resize-none overflow-y-auto bg-transparent text-sm text-gray-800 placeholder-transparent outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-base dark:text-gray-100"
            style={{
              lineHeight: '22px',
              paddingTop: '10px',
              paddingBottom: '6px',
              paddingLeft: '4px',
              paddingRight: '4px',
            }}
          />
        </div>

        {/* 🚀 Send Button */}
        <button
          onClick={handleSendMessage}
          disabled={!canSend}
          className={`rounded-full p-2 transition-all duration-300 sm:p-2.5 md:p-3 ${
            canSend
              ? 'bg-teal-500 text-white hover:bg-teal-600 hover:shadow-md dark:bg-teal-600 dark:hover:bg-teal-700'
              : 'cursor-not-allowed bg-gray-300 text-gray-500 dark:bg-gray-600 dark:text-gray-400'
          }`}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
