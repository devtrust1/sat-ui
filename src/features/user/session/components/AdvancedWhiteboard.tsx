'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  FabricObject,
  Circle as FabricCircle,
  Rect,
  Triangle as FabricTriangle,
  Line,
  IText,
  Textbox,
  Ellipse,
  Group,
  FabricImage,
  Canvas,
} from 'fabric';
import { FileUploadModal, FileWithPreview } from './FileUploadModal';
import { WhiteboardToolbar } from './WhiteboardToolbar';
import { WhiteboardPropertiesBar } from './WhiteboardPropertiesBar';
import { useWhiteboardCanvas } from '../hooks/useWhiteboardCanvas';
import { useWhiteboardTools } from '../hooks/useWhiteboardTools';
import { useWhiteboardObjects } from '../hooks/useWhiteboardObjects';
import {
  Tool,
  DEFAULT_FILL_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  DEFAULT_FONT_SIZE,
  DEFAULT_ZOOM,
} from '../constants/whiteboardConstants';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface AdvancedWhiteboardProps {
  sessionId: string | null;
  onSubmitToAI?: (canvasData: string, textContent: string) => void;
  onPrepareSubmit?: (imageData: string, textContent: string) => void;
  disabled?: boolean;
}

export default function AdvancedWhiteboard({
  sessionId,
  onSubmitToAI,
  onPrepareSubmit,
  disabled = false,
}: AdvancedWhiteboardProps) {
  const t = useTranslations();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [fillColor, setFillColor] = useState(DEFAULT_FILL_COLOR);
  const [strokeColor, setStrokeColor] = useState(DEFAULT_STROKE_COLOR);
  const [strokeWidth, setStrokeWidth] = useState(DEFAULT_STROKE_WIDTH);
  const [fontSize, setFontSize] = useState(DEFAULT_FONT_SIZE);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [showMathPanel, setShowMathPanel] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [hasSelection, setHasSelection] = useState(false);
  const [uploadedVideos, setUploadedVideos] = useState<Array<{ url: string; name: string }>>([]);

  // Drawing state for shape tools
  const isDrawingRef = useRef(false);

  // Initialize canvas
  const fabricCanvasRef = useWhiteboardCanvas({
    canvasRef,
    containerRef,
    snapToGrid,
    onSelectionCreated: () => setHasSelection(true),
    onSelectionUpdated: () => setHasSelection(true),
    onSelectionCleared: () => setHasSelection(false),
    onPathCreated: () => {
      // Keep the pen tool active for continuous drawing
      // User can manually switch to select mode when done
    },
  });

  // Handle tool changes
  useWhiteboardTools({
    canvas: fabricCanvasRef.current,
    activeTool,
    strokeColor,
    strokeWidth,
  });

  // Object manipulation functions
  const {
    deleteSelected,
    duplicateSelected,
    clearCanvas,
    insertMathSymbol,
    createTable,
    downloadCanvas,
    handleZoomIn,
    handleZoomOut,
    resetZoom,
  } = useWhiteboardObjects({
    canvas: fabricCanvasRef.current,
    fillColor,
    strokeColor,
    strokeWidth,
    fontSize,
  });

  // Handle mouse down for drawing shapes
  const handleMouseDown = useCallback(
    (options: any) => {
      const canvas = fabricCanvasRef.current;
      if (!canvas || disabled) return;

      // Skip for select, pen, and eraser modes (they use drawing mode)
      if (activeTool === 'select' || activeTool === 'pen' || activeTool === 'eraser') return;

      const pointer = canvas.getPointer(options.e);
      isDrawingRef.current = true;

      let newObject: FabricObject | null = null;

      switch (activeTool) {
        case 'rectangle':
          newObject = new Rect({
            left: pointer.x,
            top: pointer.y,
            width: 1,
            height: 1,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: true,
            perPixelTargetFind: true,
            strokeUniform: true,
            noScaleCache: false,
          });
          break;

        case 'circle':
          newObject = new FabricCircle({
            left: pointer.x,
            top: pointer.y,
            radius: 1,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: true,
            perPixelTargetFind: true,
            strokeUniform: true,
            noScaleCache: false,
          });
          break;

        case 'ellipse':
          newObject = new Ellipse({
            left: pointer.x,
            top: pointer.y,
            rx: 1,
            ry: 1,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: true,
            perPixelTargetFind: true,
            strokeUniform: true,
            noScaleCache: false,
          });
          break;

        case 'triangle':
          newObject = new FabricTriangle({
            left: pointer.x,
            top: pointer.y,
            width: 1,
            height: 1,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: true,
            perPixelTargetFind: true,
            strokeUniform: true,
            noScaleCache: false,
          });
          break;

        case 'line':
          newObject = new Line([pointer.x, pointer.y, pointer.x, pointer.y], {
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: true,
            perPixelTargetFind: true,
            strokeUniform: true,
            noScaleCache: false,
          });
          break;

        case 'text':
          const textbox = new Textbox(t('whiteboard.textPlaceholder'), {
            left: pointer.x,
            top: pointer.y,
            width: 300,
            fontSize: fontSize,
            fill: strokeColor,
            fontFamily: 'Arial',
            fontWeight: isBold ? 'bold' : 'normal',
            fontStyle: isItalic ? 'italic' : 'normal',
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: false,
            splitByGrapheme: true,
            editable: true,
            lockScalingFlip: true,
          });

          // Track placeholder state
          (textbox as any).isPlaceholder = true;
          (textbox as any).placeholderCleared = false;

          // Handle entering edit mode
          textbox.on('editing:entered', () => {
            if ((textbox as any).isPlaceholder) {
              // Select all so user can start typing immediately
              textbox.selectAll();
            }
          });

          // Handle text input - clear placeholder on first character
          textbox.on('changed', () => {
            if ((textbox as any).isPlaceholder && !(textbox as any).placeholderCleared) {
              // User started typing - clear placeholder completely
              (textbox as any).placeholderCleared = true;

              // Get current text
              const currentText = textbox.text || '';

              // If placeholder is still in the text, remove it completely
              const placeholder = t('whiteboard.textPlaceholder');
              if (currentText.includes(placeholder)) {
                // Extract only the new characters (not placeholder)
                const newText = currentText.replace(placeholder, '').trim();
                textbox.text = newText;

                // Set cursor to end
                textbox.setSelectionStart(newText.length);
                textbox.setSelectionEnd(newText.length);

                (textbox as any).isPlaceholder = false;
                canvas.renderAll();
              }
            }
          });

          // Handle exiting edit mode
          textbox.on('editing:exited', () => {
            const currentText = (textbox.text || '').trim();
            const placeholderText = t('whiteboard.textPlaceholder');

            // Remove if empty or still just placeholder
            if (currentText === '' || currentText === placeholderText) {
              canvas.remove(textbox);
              canvas.renderAll();
            } else {
              // Real text entered - ensure bounds
              (textbox as any).isPlaceholder = false;

              const canvasWidth = canvas.width || 800;
              const canvasHeight = canvas.height || 600;
              const objBounds = textbox.getBoundingRect();

              if (objBounds.left + objBounds.width > canvasWidth) {
                textbox.set({ left: canvasWidth - objBounds.width - 10 });
              }

              if (objBounds.top + objBounds.height > canvasHeight) {
                textbox.set({ top: canvasHeight - objBounds.height - 10 });
              }

              canvas.renderAll();
            }
          });

          canvas.add(textbox);
          canvas.setActiveObject(textbox);
          textbox.enterEditing();
          canvas.renderAll();
          setActiveTool('select');
          return;
      }

      if (newObject) {
        canvas.add(newObject);
        canvas.setActiveObject(newObject);
        canvas.renderAll();
      }
    },
    [activeTool, fillColor, strokeColor, strokeWidth, fontSize, isBold, isItalic, disabled]
  );

  // Handle mouse move for drawing shapes
  const handleMouseMove = useCallback(
    (options: any) => {
      const canvas = fabricCanvasRef.current;
      if (
        !canvas ||
        !isDrawingRef.current ||
        disabled ||
        activeTool === 'pen' ||
        activeTool === 'eraser'
      )
        return;

      const pointer = canvas.getPointer(options.e);
      const activeObject = canvas.getActiveObject();

      if (!activeObject) return;

      const startX = activeObject.left || 0;
      const startY = activeObject.top || 0;

      switch (activeTool) {
        case 'rectangle':
          const rect = activeObject as Rect;
          const width = pointer.x - startX;
          const height = pointer.y - startY;
          rect.set({
            width: Math.abs(width),
            height: Math.abs(height),
            left: width < 0 ? pointer.x : startX,
            top: height < 0 ? pointer.y : startY,
          });
          break;

        case 'circle':
          const circle = activeObject as FabricCircle;
          const radius = Math.sqrt(
            Math.pow(pointer.x - startX, 2) + Math.pow(pointer.y - startY, 2)
          );
          circle.set({ radius: radius });
          break;

        case 'ellipse':
          const ellipse = activeObject as Ellipse;
          ellipse.set({
            rx: Math.abs(pointer.x - startX),
            ry: Math.abs(pointer.y - startY),
          });
          break;

        case 'triangle':
          const triangle = activeObject as FabricTriangle;
          const triWidth = pointer.x - startX;
          const triHeight = pointer.y - startY;
          triangle.set({
            width: Math.abs(triWidth),
            height: Math.abs(triHeight),
            left: triWidth < 0 ? pointer.x : startX,
            top: triHeight < 0 ? pointer.y : startY,
          });
          break;

        case 'line':
          const line = activeObject as Line;
          line.set({ x2: pointer.x, y2: pointer.y });
          break;
      }

      canvas.renderAll();
    },
    [activeTool, disabled]
  );

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    isDrawingRef.current = false;

    if (
      fabricCanvasRef.current &&
      activeTool !== 'select' &&
      activeTool !== 'text' &&
      activeTool !== 'pen' &&
      activeTool !== 'eraser'
    ) {
      fabricCanvasRef.current.discardActiveObject();
      fabricCanvasRef.current.renderAll();
      setActiveTool('select');
    }
  }, [activeTool]);

  // Handle bold/italic toggling
  const handleToggleBold = useCallback(() => {
    setIsBold(!isBold);

    // Apply to selected text object if any
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      const activeObject = canvas.getActiveObject();
      if (activeObject && (activeObject.type === 'textbox' || activeObject.type === 'i-text')) {
        activeObject.set('fontWeight', !isBold ? 'bold' : 'normal');
        canvas.renderAll();
      }
    }
  }, [isBold]);

  const handleToggleItalic = useCallback(() => {
    setIsItalic(!isItalic);

    // Apply to selected text object if any
    const canvas = fabricCanvasRef.current;
    if (canvas) {
      const activeObject = canvas.getActiveObject();
      if (activeObject && (activeObject.type === 'textbox' || activeObject.type === 'i-text')) {
        activeObject.set('fontStyle', !isItalic ? 'italic' : 'normal');
        canvas.renderAll();
      }
    }
  }, [isItalic]);

  // Attach mouse events
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
    };
  }, [handleMouseDown, handleMouseMove, handleMouseUp]);

  // Change cursor based on what's under the eraser
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || activeTool !== 'eraser') return;

    const handleMouseOver = (e: any) => {
      const pointer = canvas.getPointer(e.e);

      // Check if there are any visible pen paths under the cursor
      const objects = canvas.getObjects();
      let hasVisiblePenPath = false;

      for (const obj of objects) {
        if (
          obj.type === 'path' &&
          !(obj as any).isEraserPath &&
          obj.visible &&
          obj.containsPoint(pointer)
        ) {
          hasVisiblePenPath = true;
          break;
        }
      }

      // Change cursor based on what's underneath
      if (hasVisiblePenPath) {
        canvas.defaultCursor = 'crosshair'; // Can erase
      } else {
        canvas.defaultCursor = 'not-allowed'; // Cannot erase (grid or empty area)
      }
    };

    canvas.on('mouse:move', handleMouseOver);

    return () => {
      canvas.off('mouse:move', handleMouseOver);
    };
  }, [activeTool]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;

      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();

      // Check if we're editing text
      const isEditingText =
        activeObject &&
        (activeObject.type === 'textbox' || activeObject.type === 'i-text') &&
        (activeObject as any).isEditing;

      // If editing text, don't handle any shortcuts
      if (isEditingText) {
        return;
      }

      // Check if an input element has focus (e.g., table cell editing)
      const activeElement = document.activeElement;
      const isInputFocused =
        activeElement &&
        (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA');

      // Delete key - only when not editing text and no input focused
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (isInputFocused) {
          return; // Let the input handle backspace
        }
        if (activeObject) {
          deleteSelected();
          e.preventDefault();
        }
      }

      // Ctrl/Cmd + D for duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        duplicateSelected();
      }

      // Tool shortcuts - only when not editing text and no modifiers
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !isEditingText) {
        // Don't switch tools if an input element has focus
        const activeElement = document.activeElement;
        if (
          activeElement &&
          (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')
        ) {
          return;
        }

        switch (e.key.toLowerCase()) {
          case 'v':
            setActiveTool('select');
            break;
          case 't':
            setActiveTool('text');
            break;
          case 'r':
            setActiveTool('rectangle');
            break;
          case 'c':
            setActiveTool('circle');
            break;
          case 'l':
            setActiveTool('line');
            break;
          case 'p':
            setActiveTool('pen');
            break;
          case 'e':
            setActiveTool('eraser');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, activeTool, deleteSelected, duplicateSelected]);

  // Handle snap grid toggle
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // Canvas background is always transparent
    // The grid is handled by a separate div layer underneath
    canvas.backgroundColor = 'transparent';
    canvas.renderAll();
  }, [snapToGrid]);

  // Handle file uploads
  const handleFileUpload = (files: FileWithPreview[]) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const errorMessages = canvas.getObjects().filter((obj) => (obj as any).isSystemMessage);
    errorMessages.forEach((obj) => canvas.remove(obj));
    if (errorMessages.length > 0) {
      canvas.renderAll();
    }

    files.forEach((fileItem) => {
      if (fileItem.type === 'image') {
        // Use local file blob to avoid CORS issues with S3
        const src = fileItem.file ? URL.createObjectURL(fileItem.file) : fileItem.preview!;

        // Create an Image element first to handle loading
        const imgElement = new Image();
        // Don't set crossOrigin for blob URLs
        if (!src.startsWith('blob:')) {
          imgElement.crossOrigin = 'anonymous';
        }

        imgElement.onload = () => {
          const fabricOptions = src.startsWith('blob:')
            ? undefined
            : { crossOrigin: 'anonymous' as const };
          FabricImage.fromURL(src, fabricOptions)
            .then((img) => {
              if (!img) {
                toast.error(t('whiteboard.image.loadFailed', { name: fileItem.name }));
                return;
              }

              // Scale image to fit canvas while maintaining aspect ratio
              const maxWidth = 400;
              const maxHeight = 400;

              if (img.width && img.width > maxWidth) {
                img.scaleToWidth(maxWidth);
              }
              if (img.height && img.height * (img.scaleX || 1) > maxHeight) {
                img.scaleToHeight(maxHeight);
              }

              img.set({
                left: (canvas.width || 600) / 2 - img.getScaledWidth() / 2,
                top: (canvas.height || 400) / 2 - img.getScaledHeight() / 2,
                selectable: true,
                evented: true,
              });

              canvas.add(img);
              canvas.setActiveObject(img);
              canvas.renderAll();
              toast.success(t('whiteboard.image.addSuccess', { name: fileItem.name }));

              // Clean up blob URL if it was created
              if (src.startsWith('blob:')) {
                URL.revokeObjectURL(src);
              }
            })
            .catch((error) => {
              console.error('Error creating fabric image:', error);
              toast.error(t('whiteboard.image.addToCanvasFailed', { name: fileItem.name }));

              // Clean up blob URL on error too
              if (src.startsWith('blob:')) {
                URL.revokeObjectURL(src);
              }
            });
        };

        imgElement.onerror = (error) => {
          console.error('Error loading image:', error);
          toast.error(t('whiteboard.image.networkError', { name: fileItem.name }));

          // Clean up blob URL on error
          if (src.startsWith('blob:')) {
            URL.revokeObjectURL(src);
          }
        };

        // Start loading the image
        imgElement.src = src;
      } else if (fileItem.type === 'video') {
        const videoUrl = fileItem.url || fileItem.preview!;
        setUploadedVideos((prev) => [...prev, { url: videoUrl, name: fileItem.name }]);
        const videoPlaceholder = new Rect({
          left: (canvas.width || 600) / 2 - 150,
          top: (canvas.height || 400) / 2 - 100,
          width: 300,
          height: 200,
          fill: '#2d3748',
          stroke: '#4299e1',
          strokeWidth: 3,
          rx: 8,
          ry: 8,
          selectable: true,
          evented: true,
        });

        const playIcon = new IText('▶', {
          left: (canvas.width || 600) / 2,
          top: (canvas.height || 400) / 2 - 20,
          fontSize: 48,
          fill: '#4299e1',
          originX: 'center',
          originY: 'center',
          selectable: false,
          evented: false,
        });

        const videoIcon = new IText('🎬', {
          left: (canvas.width || 600) / 2 - 135,
          top: (canvas.height || 400) / 2 - 85,
          fontSize: 20,
          selectable: false,
          evented: false,
        });

        const videoLabel = new IText(
          fileItem.name.length > 30 ? fileItem.name.substring(0, 30) + '...' : fileItem.name,
          {
            left: (canvas.width || 600) / 2,
            top: (canvas.height || 400) / 2 + 70,
            fontSize: 12,
            fill: '#a0aec0',
            originX: 'center',
            fontFamily: 'Arial',
            selectable: false,
            evented: false,
          }
        );

        const videoText = new IText('Video will play in chat', {
          left: (canvas.width || 600) / 2,
          top: (canvas.height || 400) / 2 + 30,
          fontSize: 11,
          fill: '#718096',
          originX: 'center',
          fontStyle: 'italic',
          selectable: false,
          evented: false,
        });

        // Group all elements together
        const videoGroup = new Group(
          [videoPlaceholder, videoIcon, playIcon, videoText, videoLabel],
          {
            selectable: true,
            evented: true,
          }
        );
        (videoGroup as any).isVideo = true;
        (videoGroup as any).videoUrl = videoUrl;
        (videoGroup as any).videoName = fileItem.name;

        canvas.add(videoGroup);
        canvas.renderAll();
      }
    });
  };

  // Add this helper function in your AdvancedWhiteboard.tsx component
  const hasVisibleDrawnContent = (canvas: Canvas): boolean => {
    try {
      const allObjects = canvas.getObjects();

      // Filter out system messages and check for visible, non-erased objects
      const drawableObjects = allObjects.filter((obj) => {
        // Skip system messages
        if ((obj as any).isSystemMessage) return false;

        // Skip video placeholders (they're tracked separately)
        if ((obj as any).isVideo) return false;

        // Check if object is visible
        if (!obj.visible) return false;

        // Check object dimensions - if too small, it's effectively erased
        const width = obj.getScaledWidth();
        const height = obj.getScaledHeight();
        const area = width * height;

        // Objects smaller than 100 square pixels are considered erased
        if (area < 100) return false;

        // Check if object has eraser applied
        if ((obj as any).eraser) {
          // If object has eraser, check if it's completely covered
          const eraser = (obj as any).eraser;

          // If eraser exists and has paths, the object might be partially/fully erased
          if (eraser && eraser._objects && eraser._objects.length > 0) {
            // Additional check: try to detect if object is fully erased
            // by checking if it has visible stroke or fill
            const hasVisibleStroke = obj.stroke && obj.strokeWidth && obj.strokeWidth > 0;
            const hasVisibleFill = obj.fill && obj.fill !== 'transparent';

            // If no visible properties, consider it erased
            if (!hasVisibleStroke && !hasVisibleFill) return false;

            // For paths (pen drawings), check if area is meaningful
            if (obj.type === 'path' && area < 200) return false;
          }
        }

        return true;
      });

      // If we have drawable objects, that's content regardless of color
      // This includes white shapes on white background
      if (drawableObjects.length > 0) {
        return true;
      }

      // Only do pixel check if no objects found
      // This handles cases where there might be stray pixels but no actual shapes
      return false;
    } catch (error) {
      console.error('Error checking canvas content:', error);
      // If error, fall back to checking if objects exist
      return (
        canvas
          .getObjects()
          .filter((obj) => !(obj as any).isSystemMessage && !(obj as any).isVideo && obj.visible)
          .length > 0
      );
    }
  };

  // Prepare whiteboard for submission - sends data to chat input for preview
  const handlePrepareSubmit = () => {
    if (!sessionId || disabled) return;

    const canvas = fabricCanvasRef.current;
    if (!canvas) {
      toast.error(t('whiteboard.submit.canvasNotInitialized'));
      return;
    }

    // Check for actual visible drawn content
    const hasDrawnContent = hasVisibleDrawnContent(canvas);
    const hasVideos = uploadedVideos.length > 0;

    // Validate that there's at least some visible content
    if (!hasDrawnContent && !hasVideos) {
      toast.error(t('whiteboard.submit.addContent'));
      return;
    }

    // Get all objects for processing
    const allObjects = canvas.getObjects();

    // Filter visible objects (excluding system messages)
    const visibleObjects = allObjects.filter((obj) => {
      if ((obj as any).isSystemMessage) return false;
      if (!obj.visible) return false;

      // Additional check for erased objects
      const width = obj.getScaledWidth();
      const height = obj.getScaledHeight();
      const area = width * height;

      if (area < 100) return false;

      return true;
    });

    // Separate video objects from drawable objects
    const videoObjects = visibleObjects.filter((obj) => (obj as any).isVideo);
    const nonVideoObjects = visibleObjects.filter((obj) => !(obj as any).isVideo);

    let canvasData = '';

    // Only create canvas snapshot if there are actual visible drawings/shapes/text
    if (nonVideoObjects.length > 0 && hasDrawnContent) {
      // Check if we have white or light-colored objects that might be invisible
      const hasWhiteOrLightObjects = nonVideoObjects.some((obj) => {
        const fill = obj.fill;
        const stroke = obj.stroke;

        // Check if fill is white or very light
        const isLightFill =
          fill &&
          (fill === '#ffffff' ||
            fill === '#fff' ||
            fill === 'white' ||
            fill === 'rgb(255, 255, 255)' ||
            fill === 'rgba(255, 255, 255, 1)');

        // Check if stroke is white or very light
        const isLightStroke =
          stroke &&
          (stroke === '#ffffff' ||
            stroke === '#fff' ||
            stroke === 'white' ||
            stroke === 'rgb(255, 255, 255)' ||
            stroke === 'rgba(255, 255, 255, 1)');

        return isLightFill || isLightStroke;
      });

      // Store original background
      const originalBg = canvas.backgroundColor;

      // Always set white background for AI analysis (better contrast for handwriting recognition)
      // If we have white/light objects, use a light gray background instead
      if (hasWhiteOrLightObjects) {
        canvas.backgroundColor = '#f0f0f0'; // Light gray background for white objects
      } else {
        canvas.backgroundColor = '#ffffff'; // White background for better OCR/recognition
      }

      // Temporarily hide video objects to avoid showing them in the canvas snapshot
      videoObjects.forEach((obj) => obj.set({ visible: false }));
      canvas.renderAll();

      // Take canvas snapshot with higher resolution for better AI recognition
      canvasData = canvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2, // Higher resolution for better handwriting recognition
      });

      // Restore original background
      canvas.backgroundColor = originalBg;

      // Restore video objects visibility
      videoObjects.forEach((obj) => obj.set({ visible: true }));
      canvas.renderAll();
    }

    // Extract text content from visible text objects (exclude system messages)
    // Also extract text from table cells (which are inside groups)
    const allTextObjects: string[] = [];

    visibleObjects.forEach((obj) => {
      if ((obj as any).isTable) {
        // Extract text from table cells
        const tableGroup = obj as Group;
        const tableObjects = tableGroup.getObjects();
        tableObjects.forEach((cellObj) => {
          if ((cellObj as any).isCellText) {
            // Use fullText if available (for truncated display), otherwise use text
            const text = (cellObj as any).fullText || (cellObj as IText).text;
            if (text) {
              allTextObjects.push(text);
            }
          }
        });
      } else if (
        (obj.type === 'i-text' || obj.type === 'text' || obj.type === 'textbox') &&
        !(obj as any).isSystemMessage
      ) {
        const text = (obj as IText).text;
        if (text) {
          allTextObjects.push(text);
        }
      }
    });

    const textContent = allTextObjects.join(' ');

    const contentParts: string[] = [];

    // Add text content if present
    if (textContent) {
      contentParts.push(textContent);
    }

    // Add video URLs as HTML to the text content
    if (uploadedVideos.length > 0) {
      const videoHtml = uploadedVideos
        .map((video) => `<img src="${video.url}" alt="${video.name}" />`)
        .join('');
      contentParts.push(videoHtml);
    }

    const finalTextContent = contentParts.join('\n\n');

    // If onPrepareSubmit is provided, use the new chat-style flow
    // Otherwise fall back to the original direct submission
    if (onPrepareSubmit) {
      // Clear canvas after preparing the data
      setTimeout(() => {
        if (canvas && !canvas.disposed) {
          try {
            canvas.remove(...canvas.getObjects());
            canvas.backgroundColor = '#ffffff';
            canvas.renderAll();
            setUploadedVideos([]);
          } catch (err) {
            console.error('Error clearing canvas:', err);
          }
        }
      }, 100);

      // Call the callback with the prepared data - this will close whiteboard and show preview in chat
      onPrepareSubmit(canvasData, finalTextContent);
    } else if (onSubmitToAI) {
      // Fall back to direct submission (legacy flow)
      setIsSubmitting(true);
      try {
        onSubmitToAI(canvasData, finalTextContent);

        // Clear canvas after submission
        setTimeout(() => {
          if (canvas && !canvas.disposed) {
            try {
              canvas.remove(...canvas.getObjects());
              canvas.backgroundColor = '#ffffff';
              canvas.renderAll();
              setUploadedVideos([]);
            } catch (err) {
              console.error('Error clearing canvas:', err);
            }
          }
        }, 100);
      } catch (error) {
        console.error('Failed to submit whiteboard:', error);
        toast.error(t('whiteboard.submit.submitFailed'));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="relative flex h-full max-h-screen flex-col bg-white dark:bg-gray-900">
      {/* Canvas Area with Layered Grid Background */}
      <div
        ref={containerRef}
        className="relative flex-1 overflow-auto"
        style={{
          backgroundColor: '#ffffff',
          backgroundImage: snapToGrid
            ? `
            linear-gradient(to right, rgba(59, 130, 246, 0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(59, 130, 246, 0.15) 1px, transparent 1px)
          `
            : 'none',
          backgroundSize: snapToGrid ? '20px 20px' : 'auto',
        }}
      >
        {/* Canvas Layer - always transparent background */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            backgroundColor: 'transparent',
          }}
        />
      </div>

      {/* Bottom Properties Bar */}
      <WhiteboardPropertiesBar
        fillColor={fillColor}
        strokeColor={strokeColor}
        strokeWidth={strokeWidth}
        fontSize={fontSize}
        disabled={disabled}
        isBold={isBold}
        isItalic={isItalic}
        onFillColorChange={setFillColor}
        onStrokeColorChange={setStrokeColor}
        onStrokeWidthChange={setStrokeWidth}
        onFontSizeChange={setFontSize}
        onClearAll={clearCanvas}
        onToggleBold={handleToggleBold}
        onToggleItalic={handleToggleItalic}
      />

      {/* Bottom Toolbar */}
      <WhiteboardToolbar
        activeTool={activeTool}
        disabled={disabled}
        snapToGrid={snapToGrid}
        hasSelection={hasSelection}
        showMathPanel={showMathPanel}
        zoom={zoom}
        isSubmitting={isSubmitting}
        sessionId={sessionId}
        onToolChange={setActiveTool}
        onSnapToGridToggle={() => setSnapToGrid(!snapToGrid)}
        onDuplicate={duplicateSelected}
        onDelete={deleteSelected}
        onZoomIn={() => handleZoomIn(zoom, setZoom)}
        onZoomOut={() => handleZoomOut(zoom, setZoom)}
        onResetZoom={() => resetZoom(setZoom)}
        onDownload={downloadCanvas}
        onSubmit={handlePrepareSubmit}
        onShowImageUpload={() => setShowImageUpload(true)}
        onShowVideoUpload={() => setShowVideoUpload(true)}
        onCreateTable={createTable}
        onToggleMathPanel={() => setShowMathPanel(!showMathPanel)}
        onInsertMathSymbol={(symbol) => {
          insertMathSymbol(symbol);
          setShowMathPanel(false);
        }}
      />

      {/* File Upload Modals */}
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
