import { useState, useRef, useEffect } from 'react';
import { useTheme } from 'next-themes';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Superscript,
  Subscript,
  Type,
  Quote,
  RotateCcw,
  RotateCw,
  ALargeSmall,
  Link2,
  Image as ImageIcon,
  Video,
  Volume2,
  AlignLeft,
  Minus,
  List,
  ListOrdered,
  Pilcrow,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
  Paintbrush,
  Eraser,
  Send,
  // Upload,
  Brush,
  X,
  Trash2,
  Pen,
} from 'lucide-react';
import { userApi } from '@/features/user/api/userApi';
import { FileUploadModal, FileWithPreview } from './FileUploadModal';
import { useTranslations } from 'next-intl';

interface WhiteboardProps {
  sessionId: string | null;
  onSubmitToAI?: (canvasData: string, textContent: string) => void;
  disabled?: boolean;
}

export default function Whiteboard({ sessionId, onSubmitToAI, disabled = false }: WhiteboardProps) {
  const t = useTranslations();
  const { resolvedTheme } = useTheme();
  const [content, setContent] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingMode, setDrawingMode] = useState(false);
  const [textColor, setTextColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [brushSize, setBrushSize] = useState(2);
  const [brushColor, setBrushColor] = useState('#000000');
  const [activeTool, setActiveTool] = useState<'pen' | 'eraser'>('pen');
  const [eraserSize, setEraserSize] = useState(20);
  // Store drawing data to persist when toggling modes
  const drawingDataRef = useRef<string | null>(null);

  // File upload modal states
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showVideoUpload, setShowVideoUpload] = useState(false);

  // Handle canvas resizing and initialization
  useEffect(() => {
    const initCanvas = () => {
      if (canvasRef.current && containerRef.current) {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        const rect = container.getBoundingClientRect();

        // Get device pixel ratio for high-DPI displays
        const dpr = window.devicePixelRatio || 1;

        // Get context
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Store current drawing before resizing (if canvas was already initialized)
        let tempCanvas = null;
        if (canvas.width > 0 && canvas.height > 0) {
          // Create temporary canvas to store drawing
          tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;
          const tempCtx = tempCanvas.getContext('2d');
          if (tempCtx) {
            tempCtx.drawImage(canvas, 0, 0);
          }
        }

        // Set canvas internal resolution (higher for better quality)
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        // Set CSS display size (actual size on screen)
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        // Use theme-appropriate background color
        const canvasBgColor = resolvedTheme === 'dark' ? '#1f2937' : '#ffffff';
        ctx.fillStyle = canvasBgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Now scale the context for drawing operations
        ctx.scale(dpr, dpr);
        // Set default composite operation
        ctx.globalCompositeOperation = 'source-over';

        // Restore drawing from ref if it exists (when toggling back to drawing mode)
        if (drawingDataRef.current) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0);
          };
          img.src = drawingDataRef.current;
        } else if (tempCanvas) {
          // Restore drawing if it existed (from resize)
          ctx.drawImage(tempCanvas, 0, 0);
        }
      }
    };

    if (drawingMode) {
      // Initialize canvas immediately when drawing mode is enabled
      initCanvas();
      window.addEventListener('resize', initCanvas);
      return () => window.removeEventListener('resize', initCanvas);
    }
  }, [drawingMode, resolvedTheme]);

  const execCommand = (command: string, value?: string) => {
    // Ensure focus before executing command
    if (editorRef.current) {
      editorRef.current.focus();

      // Ensure there's a selection/cursor position
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) {
        const range = document.createRange();
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }

    try {
      document.execCommand(command, false, value);
    } catch (error) {
      console.warn(`execCommand '${command}' failed:`, error);
    }

    // Maintain focus after command
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.focus();
      }
    }, 10);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawingMode || !canvasRef.current) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();

      // Set drawing properties at the start of the stroke
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Set tool-specific properties
      if (activeTool === 'eraser') {
        // Instead of destination-out, draw with background color
        ctx.globalCompositeOperation = 'source-over';
        const canvasBgColor = resolvedTheme === 'dark' ? '#1f2937' : '#ffffff';
        ctx.strokeStyle = canvasBgColor;
        ctx.lineWidth = eraserSize;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
      }

      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current || !drawingMode) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Draw line to current position
      ctx.lineTo(x, y);
      ctx.stroke();

      // Start a new path from current position for next segment
      // This prevents path accumulation issues
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const handleMouseUp = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        // Always ensure we're back to source-over
        ctx.globalCompositeOperation = 'source-over';
        ctx.closePath(); // Close the current path
      }
    }
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    if (canvasRef.current && containerRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Save the current transform
        ctx.save();

        // Reset transform to clear the entire canvas
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Fill with theme-appropriate background
        const canvasBgColor = resolvedTheme === 'dark' ? '#1f2937' : '#ffffff';
        ctx.fillStyle = canvasBgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Restore the transform
        ctx.restore();

        // Reset composite operation to default
        ctx.globalCompositeOperation = 'source-over';

        // Clear the stored drawing data
        drawingDataRef.current = null;
      }
    }
  };

  const handleTextColorChange = (color: string) => {
    setTextColor(color);
    execCommand('foreColor', color);
    // Don't close picker - let user continue adjusting or click X to close
  };

  const handleBgColorChange = (color: string) => {
    setBgColor(color);
    execCommand('hiliteColor', color);
    // Don't close picker - let user continue adjusting or click X to close
  };

  const handleSubmitWhiteboard = async () => {
    if (!sessionId || disabled) return;

    setIsSubmitting(true);
    try {
      let canvasData = '';
      if (drawingMode && canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Create a temporary canvas to export with solid background
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;
          const tempCtx = tempCanvas.getContext('2d');

          if (tempCtx) {
            // Fill with solid background color
            const canvasBgColor = resolvedTheme === 'dark' ? '#1f2937' : '#ffffff';
            tempCtx.fillStyle = canvasBgColor;
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // Draw the original canvas on top
            tempCtx.drawImage(canvas, 0, 0);

            // Export from temporary canvas
            canvasData = tempCanvas.toDataURL('image/png', 1.0);
          }
        }
      }

      const textContent = content || editorRef.current?.innerHTML || '';

      if (onSubmitToAI) {
        await onSubmitToAI(canvasData, textContent);
      } else {
        await userApi.logWhiteboardSubmission(sessionId);
        alert('Whiteboard submitted! This will be sent to AI for review.');
      }

      if (drawingMode) {
        clearCanvas();
      } else if (editorRef.current) {
        editorRef.current.innerHTML = '';
        setContent('');
      }
    } catch (error) {
      console.error('Failed to submit whiteboard:', error);
      alert('Failed to submit whiteboard. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toolbarButtons = [
    { icon: Bold, command: 'bold', tooltip: 'Bold' },
    { icon: Italic, command: 'italic', tooltip: 'Italic' },
    { icon: Underline, command: 'underline', tooltip: 'Underline' },
    { icon: Strikethrough, command: 'strikeThrough', tooltip: 'Strikethrough' },
    { icon: Superscript, command: 'superscript', tooltip: 'Superscript' },
    { icon: Subscript, command: 'subscript', tooltip: 'Subscript' },
  ];

  const formatButtons = [
    { icon: Type, command: 'removeFormat', tooltip: 'Remove Format' },
    {
      icon: Quote,
      command: 'formatBlock',
      value: 'blockquote',
      tooltip: 'Quote',
    },
    { icon: RotateCcw, command: 'undo', tooltip: 'Undo' },
    { icon: RotateCw, command: 'redo', tooltip: 'Redo' },
  ];

  const alignButtons = [
    { icon: AlignLeft, command: 'justifyLeft', tooltip: 'Align Left' },
    {
      icon: Minus,
      command: 'insertHorizontalRule',
      tooltip: 'Horizontal Rule',
    },
    { icon: List, command: 'insertUnorderedList', tooltip: 'Bullet List' },
    {
      icon: ListOrdered,
      command: 'insertOrderedList',
      tooltip: 'Numbered List',
    },
    { icon: Pilcrow, command: 'formatBlock', value: 'p', tooltip: 'Paragraph' },
    { icon: AlignCenter, command: 'justifyCenter', tooltip: 'Align Center' },
    { icon: AlignRight, command: 'justifyRight', tooltip: 'Align Right' },
    { icon: AlignJustify, command: 'justifyFull', tooltip: 'Justify' },
  ];

  const handleFileUpload = (files: FileWithPreview[]) => {
    if (!editorRef.current || drawingMode) return;

    const processFiles = async () => {
      for (const fileItem of files) {
        const src = fileItem.url!;

        let mediaHtml = '';
        if (fileItem.type === 'image') {
          mediaHtml = `
            <div style="margin: 0.5rem 0;">
              <img 
                src="${src}" 
                alt="${fileItem.name}" 
                style="max-width: 100%; height: auto; display: block; border-radius: 4px;" 
                contenteditable="false"
                data-uploaded="true"
              />
            </div>
            <p><br></p>
          `;
        } else if (fileItem.type === 'video') {
          mediaHtml = `
            <div style="margin: 0.5rem 0;">
              <video 
                controls 
                style="max-width: 100%; height: auto; display: block; border-radius: 4px;" 
                contenteditable="false"
                data-uploaded="true"
              >
                <source src="${src}" type="${fileItem.file?.type || 'video/mp4'}" />
                Your browser does not support the video tag.
              </video>
            </div>
            <p><br></p>
          `;
        }

        if (mediaHtml && editorRef.current) {
          // Ensure editor is focused
          editorRef.current.focus();

          try {
            // Save current selection
            const selection = window.getSelection();
            const range = selection?.rangeCount ? selection.getRangeAt(0) : null;

            // Insert the HTML
            document.execCommand('insertHTML', false, mediaHtml);

            // If insertHTML fails, try alternative method
            if (editorRef.current.innerHTML.indexOf(src) === -1) {
              const tempDiv = document.createElement('div');
              tempDiv.innerHTML = mediaHtml;

              if (range) {
                range.deleteContents();
                range.insertNode(tempDiv);
              } else {
                editorRef.current.appendChild(tempDiv);
              }
            }
          } catch (error) {
            console.error('Failed to insert media:', error);
            // Fallback: append to the end
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = mediaHtml;
            editorRef.current.appendChild(tempDiv);
          }

          // Update content state
          setContent(editorRef.current.innerHTML);

          // Small delay to ensure DOM is updated
          await new Promise((resolve) => setTimeout(resolve, 50));
        }

        // Clean up object URLs for local files that were uploaded
        if (fileItem.file && fileItem.preview && !fileItem.url) {
          URL.revokeObjectURL(fileItem.preview);
        }
      }
    };

    processFiles().catch(console.error);
  };

  // Alternative method for inserting media that's more reliable
  const insertMediaAtCursor = (html: string) => {
    if (!editorRef.current) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      // If no selection, append to the end
      editorRef.current.innerHTML += html;
      return;
    }

    const range = selection.getRangeAt(0);
    const fragment = range.createContextualFragment(html);

    // Delete any selected content
    range.deleteContents();

    // Insert the media
    range.insertNode(fragment);

    // Move cursor after the inserted content
    range.setStartAfter(fragment.lastChild!);
    range.setEndAfter(fragment.lastChild!);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const handleCommand = (command: string, value?: string) => {
    // Ensure editor is focused before any operation
    const ensureFocus = () => {
      if (editorRef.current) {
        editorRef.current.focus();

        // Create a selection/cursor position if none exists
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) {
          const range = document.createRange();
          range.selectNodeContents(editorRef.current);
          range.collapse(false); // Move to end
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      }
    };

    if (command === 'uploadImage') {
      setShowImageUpload(true);
      return;
    } else if (command === 'uploadVideo') {
      setShowVideoUpload(true);
      return;
    } else if (command === 'createLink') {
      const url = prompt('Enter URL:');
      if (url) {
        ensureFocus();
        const formattedUrl = url.match(/^https?:\/\//) ? url : `https://${url}`;
        execCommand(command, formattedUrl);
      }
    } else if (command === 'insertImage') {
      const url = prompt('Enter image URL:');
      if (url) {
        ensureFocus();
        const formattedUrl = url.match(/^https?:\/\//) ? url : `https://${url}`;

        const imgHtml = `
          <div style="margin: 0.5rem 0;">
            <img src="${formattedUrl}" alt="Image" style="max-width: 100%; height: auto; display: block; border-radius: 4px;" contenteditable="false" />
          </div>
          <p><br></p>
        `;

        insertMediaAtCursor(imgHtml);
        setContent(editorRef.current?.innerHTML || '');
      }
    } else if (command === 'fontSize') {
      const size = prompt('Enter font size (1-7):');
      if (size) {
        ensureFocus();
        execCommand(command, size);
      }
    } else if (command === 'insertVideo') {
      const url = prompt('Enter video URL:');
      if (url) {
        ensureFocus();
        const formattedUrl = url.match(/^https?:\/\//) ? url : `https://${url}`;
        const videoHtml = `
          <div style="margin: 0.5rem 0;">
            <video controls style="max-width: 100%; height: auto; display: block; border-radius: 4px;" contenteditable="false">
              <source src="${formattedUrl}" />
              Your browser does not support the video tag.
            </video>
          </div>
          <p><br></p>
        `;

        insertMediaAtCursor(videoHtml);
        setContent(editorRef.current?.innerHTML || '');
      }
    } else if (command === 'insertAudio') {
      const url = prompt('Enter audio URL:');
      if (url) {
        ensureFocus();
        const formattedUrl = url.match(/^https?:\/\//) ? url : `https://${url}`;
        const audioHtml = `
          <div style="margin: 0.5rem 0;">
            <audio controls style="width: 100%;" contenteditable="false">
              <source src="${formattedUrl}" />
              Your browser does not support the audio tag.
            </audio>
          </div>
          <p><br></p>
        `;

        insertMediaAtCursor(audioHtml);
        setContent(editorRef.current?.innerHTML || '');
      }
    } else {
      ensureFocus();
      execCommand(command, value);
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.focus();
          setContent(editorRef.current.innerHTML);
        }
      }, 10);
    }
  };

  return (
    <div className="flex h-full max-h-screen flex-col overflow-hidden">
      {/* Main content area with proper flex layout */}
      <div
        ref={containerRef}
        className="relative flex min-h-0 flex-1 flex-col bg-white dark:bg-gray-900"
      >
        {!drawingMode ? (
          <div
            ref={editorRef}
            contentEditable={!disabled}
            className={`whiteboard-editor min-h-0 flex-1 overflow-y-auto px-4 py-4 outline-none dark:text-gray-100 ${
              disabled ? 'cursor-not-allowed opacity-50' : ''
            }`}
            style={{
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              minHeight: '200px',
            }}
            onInput={(e) => setContent(e.currentTarget.innerHTML)}
            onPaste={(e) => {
              // Handle paste events to ensure content is updated
              setTimeout(() => {
                setContent(e.currentTarget.innerHTML);
              }, 0);
            }}
            onBlur={() => {
              setContent(editorRef.current?.innerHTML || '');
            }}
            suppressContentEditableWarning
          />
        ) : (
          <canvas
            ref={canvasRef}
            className={`h-full w-full flex-1 bg-white dark:bg-gray-800 ${
              disabled
                ? 'cursor-not-allowed opacity-50'
                : activeTool === 'eraser'
                  ? 'cursor-cell'
                  : 'cursor-crosshair'
            }`}
            onMouseDown={disabled ? undefined : handleMouseDown}
            onMouseMove={disabled ? undefined : handleMouseMove}
            onMouseUp={disabled ? undefined : handleMouseUp}
            onMouseLeave={disabled ? undefined : handleMouseUp}
          />
        )}
      </div>

      {/* Sticky toolbar at bottom */}
      <div className="max-h-32 flex-shrink-0 overflow-visible border-t border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800">
        {/* First toolbar row */}
        <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 px-2 py-2 dark:border-gray-700">
          {toolbarButtons.map((btn, idx) => (
            <button
              key={idx}
              onClick={() => handleCommand(btn.command)}
              className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
              title={btn.tooltip}
              type="button"
              disabled={drawingMode || disabled}
            >
              <btn.icon size={16} />
            </button>
          ))}

          <div className="mx-1 h-4 w-px bg-gray-300 dark:bg-gray-600" />

          {formatButtons.map((btn, idx) => (
            <button
              key={idx}
              onClick={() => handleCommand(btn.command, btn.value)}
              className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
              title={btn.tooltip}
              type="button"
              disabled={drawingMode || disabled}
            >
              <btn.icon size={16} />
            </button>
          ))}

          <div className="mx-1 h-4 w-px bg-gray-300 dark:bg-gray-600" />

          <button
            onClick={() => handleCommand('fontSize')}
            className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
            title="Font Size"
            type="button"
            disabled={drawingMode || disabled}
          >
            <ALargeSmall size={16} />
          </button>

          {/* Color pickers */}
          <div className="relative">
            <button
              onClick={() => setShowTextColorPicker(!showTextColorPicker)}
              className={`rounded p-2 text-sm transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-700 ${
                showTextColorPicker
                  ? 'bg-gray-200 dark:bg-gray-700'
                  : 'text-gray-700 dark:text-gray-300'
              }`}
              title="Text Color"
              type="button"
              disabled={drawingMode || disabled}
            >
              <Palette size={18} />
            </button>
            {showTextColorPicker && (
              <div className="absolute bottom-full left-0 z-50 mb-2 rounded-lg border border-gray-300 bg-white p-4 shadow-xl dark:border-gray-600 dark:bg-gray-700">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Text Color
                    </label>
                    <button
                      onClick={() => setShowTextColorPicker(false)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                      title="Close"
                      type="button"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => handleTextColorChange(e.target.value)}
                    className="h-16 w-32 cursor-pointer rounded border border-gray-300 dark:border-gray-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowBgColorPicker(!showBgColorPicker)}
              className={`rounded p-2 text-sm transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-700 ${
                showBgColorPicker
                  ? 'bg-gray-200 dark:bg-gray-700'
                  : 'text-gray-700 dark:text-gray-300'
              }`}
              title="Highlight Color"
              type="button"
              disabled={drawingMode || disabled}
            >
              <Brush size={18} />
            </button>
            {showBgColorPicker && (
              <div className="absolute bottom-full left-0 z-50 mb-2 rounded-lg border border-gray-300 bg-white p-4 shadow-xl dark:border-gray-600 dark:bg-gray-700">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Highlight Color
                    </label>
                    <button
                      onClick={() => setShowBgColorPicker(false)}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                      title="Close"
                      type="button"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => handleBgColorChange(e.target.value)}
                    className="h-16 w-32 cursor-pointer rounded border border-gray-300 dark:border-gray-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Media buttons */}
          <button
            onClick={() => handleCommand('createLink')}
            className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
            title="Insert Link"
            type="button"
            disabled={drawingMode || disabled}
          >
            <Link2 size={16} />
          </button>

          {/* Image Upload Button */}
          <button
            onClick={() => handleCommand('uploadImage')}
            className="rounded p-1.5 text-sm transition-colors hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-teal-900/20"
            title={t('whiteboard.uploadImage')}
            type="button"
            disabled={drawingMode || disabled}
          >
            <ImageIcon size={14} className="-ml-1 inline" />
          </button>

          {/* Video Upload Button */}
          <button
            onClick={() => handleCommand('uploadVideo')}
            className="rounded p-1.5 text-sm transition-colors hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-teal-900/20"
            title={t('whiteboard.uploadVideo')}
            type="button"
            disabled={drawingMode || disabled}
          >
            <Video size={14} className="-ml-1 inline" />
          </button>

          <button
            onClick={() => handleCommand('insertAudio')}
            className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
            title="Insert Audio"
            type="button"
            disabled={drawingMode || disabled}
          >
            <Volume2 size={16} />
          </button>

          {/* Drawing mode toggle */}
          <div className="mx-1 h-4 w-px bg-gray-300 dark:bg-gray-600" />

          <button
            onClick={() => {
              if (drawingMode && canvasRef.current) {
                // Ensure canvas context is in clean state before saving
                const ctx = canvasRef.current.getContext('2d');
                if (ctx) {
                  ctx.globalCompositeOperation = 'source-over';
                }
                // Save canvas data before toggling off
                drawingDataRef.current = canvasRef.current.toDataURL('image/png', 1.0);
              }
              setDrawingMode(!drawingMode);
              // Reset to pen tool when toggling drawing mode
              if (!drawingMode) {
                setActiveTool('pen');
              }
            }}
            className={`rounded p-1.5 text-sm transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 ${
              drawingMode
                ? 'bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400'
                : 'text-gray-700 dark:text-gray-300'
            }`}
            title="Drawing Mode"
            type="button"
          >
            <Paintbrush size={16} />
          </button>

          {/* Drawing controls */}
          {drawingMode && (
            <>
              {/* Pen Tool */}
              <button
                onClick={() => setActiveTool('pen')}
                className={`rounded p-1.5 text-sm transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 ${
                  activeTool === 'pen'
                    ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
                title="Pen Tool"
                type="button"
              >
                <Pen size={16} />
              </button>

              {/* Eraser Tool */}
              <button
                onClick={() => setActiveTool('eraser')}
                className={`rounded p-1.5 text-sm transition-colors hover:bg-gray-200 dark:hover:bg-gray-700 ${
                  activeTool === 'eraser'
                    ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
                title="Eraser Tool"
                type="button"
              >
                <Eraser size={16} />
              </button>

              {/* Tool Settings */}
              {activeTool === 'pen' ? (
                <>
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    className="h-6 w-6 cursor-pointer rounded"
                    title="Pen Color"
                  />
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-12"
                    title="Pen Size"
                  />
                </>
              ) : (
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={eraserSize}
                  onChange={(e) => setEraserSize(Number(e.target.value))}
                  className="w-12"
                  title="Eraser Size"
                />
              )}

              {/* Clear All Button */}
              <div className="mx-1 h-4 w-px bg-gray-300 dark:bg-gray-600" />
              <button
                onClick={clearCanvas}
                className="rounded p-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                title="Clear All"
                type="button"
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>

        {/* Second toolbar row - alignment and submit */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {alignButtons.map((btn, idx) => (
              <button
                key={idx}
                onClick={() => handleCommand(btn.command, btn.value)}
                className="rounded p-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700"
                title={btn.tooltip}
                type="button"
                disabled={drawingMode || disabled}
              >
                <btn.icon size={16} />
              </button>
            ))}
          </div>

          {/* Submit button */}
          <button
            onClick={handleSubmitWhiteboard}
            disabled={!sessionId || isSubmitting || disabled || (!content.trim() && !drawingMode)}
            className="flex flex-shrink-0 items-center gap-2 rounded-lg bg-teal-500 px-3 py-1.5 text-sm font-medium text-white transition-all hover:bg-teal-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-700"
            title={
              disabled
                ? 'Start a new session to submit whiteboard'
                : 'Submit to AI for analysis and step-by-step help'
            }
            type="button"
          >
            {isSubmitting ? (
              <>
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={14} />
                Submit to AI
              </>
            )}
          </button>
        </div>
      </div>

      {/* File Upload Modals - Using backend validation constants (50MB, 5 files) */}
      <FileUploadModal
        isOpen={showImageUpload}
        onClose={() => setShowImageUpload(false)}
        onUpload={handleFileUpload}
        mode="image"
      />

      <FileUploadModal
        isOpen={showVideoUpload}
        onClose={() => setShowVideoUpload(false)}
        onUpload={handleFileUpload}
        mode="video"
      />
    </div>
  );
}
