import { useEffect, useRef } from 'react';
import { Canvas, PencilBrush } from 'fabric';
import { GRID_SIZE } from '../constants/whiteboardConstants';

interface UseWhiteboardCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  snapToGrid: boolean;
  onSelectionCreated: () => void;
  onSelectionUpdated: () => void;
  onSelectionCleared: () => void;
  onPathCreated: () => void;
}

export const useWhiteboardCanvas = ({
  canvasRef,
  containerRef,
  snapToGrid,
  onSelectionCreated,
  onSelectionUpdated,
  onSelectionCleared,
  onPathCreated,
}: UseWhiteboardCanvasProps) => {
  const fabricCanvasRef = useRef<Canvas | null>(null);

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current || fabricCanvasRef.current) {
      return;
    }

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();

    // Canvas matches viewport size - no default scrollbars
    const canvas = new Canvas(canvasRef.current, {
      width: rect.width,
      height: rect.height,
      backgroundColor: 'transparent', // Always transparent, grid is a separate layer
      perPixelTargetFind: true, // More accurate hit detection
      targetFindTolerance: 5, // Standard tolerance for selection
      preserveObjectStacking: true, // Maintain object z-order
      selection: true, // Enable selection
      selectionBorderColor: '#2563eb', // Blue selection border
      selectionColor: 'rgba(37, 99, 235, 0.1)', // Semi-transparent blue selection fill
      selectionLineWidth: 2, // Selection border width
      // Disable multi-select to ensure single object selection
      selectionKey: 'shiftKey', // Only allow multi-select with shift
      altSelectionKey: 'ctrlKey', // Alternative multi-select key
      renderOnAddRemove: true, // Ensure canvas re-renders when objects are removed
      skipOffscreen: false, // Render all objects even if offscreen
    });

    // Initialize the free drawing brush with default values
    canvas.freeDrawingBrush = new PencilBrush(canvas);
    canvas.freeDrawingBrush.color = '#000000';
    canvas.freeDrawingBrush.width = 2;

    fabricCanvasRef.current = canvas;

    // Mouse wheel zoom - DISABLED
    // canvas.on('mouse:wheel', (opt: any) => {
    //   const evt = opt.e;
    //   evt.preventDefault();
    //   evt.stopPropagation();
    //   // Zoom functionality disabled
    // });

    // Handle selection events
    canvas.on('selection:created', onSelectionCreated);
    canvas.on('selection:updated', onSelectionUpdated);
    canvas.on('selection:cleared', onSelectionCleared);

    // Handle path creation (pen tool) - auto switch to select mode after drawing
    canvas.on('path:created', (e: any) => {
      console.log('✅ Path created successfully:', e.path);
      onPathCreated();
    });

    // Handle object addition - manage layer ordering
    canvas.on('object:added', (e: any) => {
      const obj = e.target;

      if (obj && obj.type !== 'path') {
        // For non-path objects (shapes, text, tables) - keep them above paths
        canvas.bringObjectToFront(obj);
        canvas.renderAll();
      }
    });

    // Handle object removal - ensure clean removal without artifacts
    canvas.on('object:removed', () => {
      // Force a full canvas re-render to clear any artifacts
      canvas.requestRenderAll();
      setTimeout(() => {
        canvas.clearContext(canvas.getContext());
        canvas.renderAll();
      }, 10);
    });

    // Handle resize
    const handleResize = () => {
      const newRect = container.getBoundingClientRect();
      if (canvas) {
        const currentZoom = canvas.getZoom();
        let newWidth, newHeight;

        if (currentZoom > 1) {
          // Zoomed in: canvas size scales with zoom
          newWidth = newRect.width * currentZoom;
          newHeight = newRect.height * currentZoom;
        } else {
          // Default or zoomed out: canvas matches viewport
          newWidth = newRect.width;
          newHeight = newRect.height;
        }

        canvas.setDimensions({ width: newWidth, height: newHeight });
        canvas.renderAll();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        canvas.dispose();
      }
      fabricCanvasRef.current = null;
    };
  }, []);

  // Keep canvas background always transparent - grid is handled by container div
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    // Always keep canvas transparent so the container background (white or grid) shows through
    canvas.backgroundColor = 'transparent';
    canvas.renderAll();
  }, [snapToGrid]);

  // Handle snap to grid and smart boundary constraints
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const handleObjectMoving = (e: any) => {
      const obj = e.target;
      if (!obj) return;

      let left = obj.left || 0;
      let top = obj.top || 0;

      // Apply snap to grid if enabled
      if (snapToGrid) {
        left = Math.round(left / GRID_SIZE) * GRID_SIZE;
        top = Math.round(top / GRID_SIZE) * GRID_SIZE;
      }

      // Update position
      obj.set({ left, top });
      obj.setCoords();

      // Get object bounding rect (accounts for rotation, scaling, etc.)
      const objBounds = obj.getBoundingRect();

      // Keep objects within the actual canvas bounds (not viewport)
      // This allows objects to exist beyond viewport when zoomed/panned
      const canvasWidth = canvas.width || 0;
      const canvasHeight = canvas.height || 0;

      // Enforce containment within actual canvas boundaries
      // Objects must stay fully within the canvas
      const minLeft = 0;
      const maxLeft = canvasWidth - objBounds.width;
      const minTop = 0;
      const maxTop = canvasHeight - objBounds.height;

      // Adjust position if object is being dragged too far out
      let adjustedLeft = left;
      let adjustedTop = top;
      let needsAdjustment = false;

      if (objBounds.left < minLeft) {
        adjustedLeft = left + (minLeft - objBounds.left);
        needsAdjustment = true;
      }
      if (objBounds.left > maxLeft) {
        adjustedLeft = left - (objBounds.left - maxLeft);
        needsAdjustment = true;
      }
      if (objBounds.top < minTop) {
        adjustedTop = top + (minTop - objBounds.top);
        needsAdjustment = true;
      }
      if (objBounds.top > maxTop) {
        adjustedTop = top - (objBounds.top - maxTop);
        needsAdjustment = true;
      }

      if (needsAdjustment) {
        obj.set({ left: adjustedLeft, top: adjustedTop });
        obj.setCoords();
      }
    };

    const handleObjectModified = (e: any) => {
      const obj = e.target;
      if (!obj) return;

      // Re-run the same boundary check after modification (scaling, rotating, etc.)
      handleObjectMoving(e);
    };

    canvas.on('object:moving', handleObjectMoving);
    canvas.on('object:modified', handleObjectModified);
    canvas.on('object:scaling', handleObjectMoving);

    return () => {
      canvas.off('object:moving', handleObjectMoving);
      canvas.off('object:modified', handleObjectModified);
      canvas.off('object:scaling', handleObjectMoving);
    };
  }, [snapToGrid]);

  return fabricCanvasRef;
};
