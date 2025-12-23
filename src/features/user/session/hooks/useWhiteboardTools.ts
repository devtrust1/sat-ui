import { useEffect, useCallback } from 'react';
import {
  Canvas,
  PencilBrush,
  Rect,
  Circle as FabricCircle,
  Ellipse,
  Triangle as FabricTriangle,
  Line,
} from 'fabric';
import { EraserBrush } from '@erase2d/fabric';
import { Tool } from '../constants/whiteboardConstants';

interface UseWhiteboardToolsProps {
  canvas: Canvas | null;
  activeTool: Tool;
  strokeColor: string;
  strokeWidth: number;
  fillColor?: string;
  fontSize?: number;
}

export const useWhiteboardTools = ({
  canvas,
  activeTool,
  strokeColor,
  strokeWidth,
  fillColor = 'transparent',
  // fontSize = 24,
}: UseWhiteboardToolsProps) => {
  // Configure all objects for proper eraser compatibility
  const configureObjectsForEraser = useCallback(() => {
    if (!canvas) return;

    const objects = canvas.getObjects();
    objects.forEach((obj) => {
      // Don't modify paths as they're handled by EraserBrush
      if (obj.type === 'path') {
        obj.set({
          erasable: true,
          selectable: false,
          evented: true,
        });
      } else {
        // For shapes, text, and other objects
        obj.set({
          erasable: true,
          objectCaching: true, // Keep caching enabled for better performance
          dirty: true, // Force redraw
          selectable: false,
          evented: true, // Essential for eraser to detect the object
          perPixelTargetFind: true,
        });
      }
      obj.setCoords(); // Update coordinates
    });
  }, [canvas]);

  const configureObjectsForNormal = useCallback(() => {
    if (!canvas) return;

    const objects = canvas.getObjects();
    objects.forEach((obj) => {
      obj.set({
        selectable: activeTool === 'select',
        evented: true,
        erasable: true, // Keep erasable for future use
        objectCaching: true, // Re-enable for better performance
        dirty: true,
      });
      obj.setCoords();
    });
  }, [canvas, activeTool]);

  const setupPenTool = useCallback(() => {
    if (!canvas) return;

    console.log('🎨 Activating pen tool');
    canvas.isDrawingMode = true;

    const pencilBrush = new PencilBrush(canvas);
    pencilBrush.color = strokeColor;
    pencilBrush.width = strokeWidth;
    (pencilBrush as any).decimate = 0.4;

    canvas.freeDrawingBrush = pencilBrush;
    canvas.selection = false;
    canvas.defaultCursor = 'crosshair';
    canvas.setCursor('crosshair');

    configureObjectsForEraser();
  }, [canvas, strokeColor, strokeWidth, configureObjectsForEraser]);

  const setupEraserTool = useCallback(() => {
    if (!canvas) return;

    console.log('🗑️ Activating eraser with glow effect');
    canvas.isDrawingMode = true;

    const eraserBrush = new EraserBrush(canvas);
    const eraserWidth = strokeWidth * 2;
    eraserBrush.width = eraserWidth;

    canvas.freeDrawingBrush = eraserBrush;
    canvas.selection = false;
    canvas.defaultCursor = 'crosshair';
    canvas.setCursor('crosshair');

    // CRITICAL: Configure all existing objects for eraser compatibility
    configureObjectsForEraser();

    // Track eraser trail for glow effect
    let eraserTrail: Array<{ x: number; y: number; radius: number; alpha: number }> = [];
    let isErasing = false;

    const drawGlowEffect = () => {
      const ctx = canvas.getContext();

      eraserTrail.forEach((point) => {
        // Fade out older points
        point.alpha -= 0.05;
        point.radius += 0.5;

        if (point.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = point.alpha;
          ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#3b82f6';
          ctx.beginPath();
          ctx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Remove faded points
      eraserTrail = eraserTrail.filter((p) => p.alpha > 0);

      if (eraserTrail.length > 0 || isErasing) {
        canvas.requestRenderAll();
        requestAnimationFrame(drawGlowEffect);
      }
    };

    // Handle erasing shapes on mouse move
    const handleErasingShapes = (e: any) => {
      if (!isErasing) return;

      const pointer = canvas.getPointer(e.e);
      const objects = canvas.getObjects();

      // Check each object to see if eraser is touching it
      objects.forEach((obj) => {
        // Skip paths as they're handled by EraserBrush
        if (obj.type === 'path') return;

        // Skip non-erasable objects
        if ((obj as any).erasable === false) return;

        // Check if pointer is within eraser radius of the object
        const objBounds = obj.getBoundingRect();
        // const objCenterX = objBounds.left + objBounds.width / 2;
        // const objCenterY = objBounds.top + objBounds.height / 2;

        // Check if eraser touches object bounds
        const isOverlapping =
          pointer.x >= objBounds.left - eraserWidth &&
          pointer.x <= objBounds.left + objBounds.width + eraserWidth &&
          pointer.y >= objBounds.top - eraserWidth &&
          pointer.y <= objBounds.top + objBounds.height + eraserWidth;

        if (isOverlapping) {
          // Remove the object completely to avoid white artifacts
          canvas.remove(obj);
          console.log('Removed shape:', obj.type);
        }
      });

      canvas.requestRenderAll();
    };

    const handleMouseDown = () => {
      isErasing = true;
      drawGlowEffect();
    };

    const handleMouseMove = (e: any) => {
      if (isErasing) {
        const pointer = canvas.getPointer(e.e);
        eraserTrail.push({
          x: pointer.x,
          y: pointer.y,
          radius: eraserWidth / 2,
          alpha: 0.8,
        });

        // Limit trail length
        if (eraserTrail.length > 20) {
          eraserTrail.shift();
        }

        // Handle erasing shapes
        handleErasingShapes(e);
      }
    };

    const handleMouseUp = () => {
      isErasing = false;
    };

    // Add event listeners for glow effect
    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      // Cleanup event listeners
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
    };
  }, [canvas, strokeWidth, configureObjectsForEraser]);

  const setupSelectTool = useCallback(() => {
    if (!canvas) return;

    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';
    canvas.setCursor('default');

    configureObjectsForNormal();
  }, [canvas, configureObjectsForNormal]);

  const setupShapeTool = useCallback(() => {
    if (!canvas) return;

    canvas.isDrawingMode = false;
    canvas.selection = false;
    canvas.defaultCursor = 'crosshair';
    canvas.setCursor('crosshair');

    // Ensure existing objects are still erasable
    configureObjectsForEraser();
  }, [canvas, configureObjectsForEraser]);

  // Main useEffect
  useEffect(() => {
    if (!canvas) return;

    let cleanup: (() => void) | undefined;

    switch (activeTool) {
      case 'pen':
        setupPenTool();
        break;

      case 'eraser':
        cleanup = setupEraserTool();
        break;

      case 'select':
        setupSelectTool();
        break;

      case 'rectangle':
      case 'circle':
      case 'ellipse':
      case 'triangle':
      case 'line':
      case 'text':
        setupShapeTool();
        break;

      default:
        canvas.isDrawingMode = false;
        canvas.selection = false;
        canvas.defaultCursor = 'default';
        canvas.setCursor('default');
    }

    // Force canvas refresh
    canvas.requestRenderAll();

    return () => {
      if (cleanup) {
        cleanup();
      }
    };
  }, [canvas, activeTool, setupPenTool, setupEraserTool, setupSelectTool, setupShapeTool]);

  // Function to create shapes (to be used in your component)
  const createShape = useCallback(
    (shapeType: Tool, pointer: { x: number; y: number }) => {
      if (!canvas) return null;

      const shapeConfig = {
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
        selectable: true,
        evented: true,
        erasable: true,
        objectCaching: false,
        perPixelTargetFind: true,
        dirty: true,
        globalCompositeOperation: 'source-over' as const,
      };

      let newObject;

      switch (shapeType) {
        case 'rectangle':
          newObject = new Rect({
            left: pointer.x,
            top: pointer.y,
            width: 1,
            height: 1,
            ...shapeConfig,
          });
          break;

        case 'circle':
          newObject = new FabricCircle({
            left: pointer.x,
            top: pointer.y,
            radius: 1,
            ...shapeConfig,
          });
          break;

        case 'ellipse':
          newObject = new Ellipse({
            left: pointer.x,
            top: pointer.y,
            rx: 1,
            ry: 1,
            ...shapeConfig,
          });
          break;

        case 'triangle':
          newObject = new FabricTriangle({
            left: pointer.x,
            top: pointer.y,
            width: 1,
            height: 1,
            ...shapeConfig,
          });
          break;

        case 'line':
          newObject = new Line([pointer.x, pointer.y, pointer.x, pointer.y], {
            stroke: strokeColor,
            strokeWidth: strokeWidth,
            selectable: true,
            evented: true,
            erasable: true,
            objectCaching: false,
            perPixelTargetFind: true,
            dirty: true,
          });
          break;

        default:
          return null;
      }

      if (newObject) {
        canvas.add(newObject);
        canvas.setActiveObject(newObject);

        // Force refresh to ensure eraser compatibility
        canvas.requestRenderAll();
        setTimeout(() => {
          canvas.requestRenderAll();
        }, 50);
      }

      return newObject;
    },
    [canvas, fillColor, strokeColor, strokeWidth]
  );

  // Function to force canvas refresh (useful after adding multiple objects)
  const forceCanvasRefresh = useCallback(() => {
    if (canvas) {
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      setTimeout(() => {
        canvas.requestRenderAll();
      }, 100);
    }
  }, [canvas]);

  return {
    createShape,
    forceCanvasRefresh,
    configureObjectsForEraser,
    configureObjectsForNormal,
  };
};
