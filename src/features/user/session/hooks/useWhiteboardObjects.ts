import { useCallback, useEffect, useRef } from 'react';
import { Canvas, Rect, IText, Group } from 'fabric';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

interface UseWhiteboardObjectsProps {
  canvas: Canvas | null;
  fillColor: string;
  strokeColor: string;
  strokeWidth: number;
  fontSize: number;
}

export const useWhiteboardObjects = ({
  canvas,
  strokeColor,
  fontSize,
}: UseWhiteboardObjectsProps) => {
  const t = useTranslations();
  const deleteSelected = useCallback(() => {
    if (!canvas) return;

    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length > 0) {
      activeObjects.forEach((obj) => canvas.remove(obj));
      canvas.discardActiveObject();
      canvas.renderAll();
    }
  }, [canvas]);

  const duplicateSelected = useCallback(() => {
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      activeObject.clone().then((cloned: any) => {
        cloned.set({
          left: (cloned.left || 0) + 20,
          top: (cloned.top || 0) + 20,
          selectable: true,
          evented: true,
        });
        canvas.add(cloned);
        canvas.setActiveObject(cloned);
        canvas.renderAll();
      });
    }
  }, [canvas]);

  const clearCanvas = useCallback(() => {
    if (!canvas) return;
    try {
      // Remove all objects instead of calling clear() to avoid context errors
      canvas.remove(...canvas.getObjects());
      canvas.backgroundColor = '#ffffff';
      canvas.renderAll();
    } catch (err) {
      console.error('Error clearing canvas:', err);
    }
  }, [canvas]);

  const insertMathSymbol = useCallback(
    (symbol: string) => {
      if (!canvas) return;

      const text = new IText(symbol, {
        left: (canvas.width || 400) / 2,
        top: (canvas.height || 400) / 2,
        fontSize: fontSize * 1.5,
        fill: strokeColor,
        fontFamily: 'Arial',
        selectable: true,
        evented: true,
      });

      canvas.add(text);
      canvas.setActiveObject(text);
      canvas.renderAll();
    },
    [canvas, fontSize, strokeColor]
  );

  // Store table cell data (text content for each cell)
  const tableCellDataRef = useRef<Map<string, Map<string, string>>>(new Map());

  const createTable = useCallback(() => {
    if (!canvas) return;

    const rowsStr = prompt(t('whiteboard.table.numberOfRows'), '3');
    const colsStr = prompt(t('whiteboard.table.numberOfColumns'), '3');
    if (rowsStr === null || colsStr === null) {
      return;
    }

    const rows = parseInt(rowsStr);
    const cols = parseInt(colsStr);

    if (isNaN(rows) || isNaN(cols) || rows < 1 || cols < 1) {
      toast.error(t('whiteboard.table.invalidDimensions'));
      return;
    }

    const cellWidth = 100;
    const cellHeight = 36;
    const tableId = `table_${Date.now()}`;
    const tableObjects: (Rect | IText)[] = [];

    // Initialize cell data storage for this table
    tableCellDataRef.current.set(tableId, new Map());

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        // Create cell border
        const cell = new Rect({
          left: j * cellWidth,
          top: i * cellHeight,
          width: cellWidth,
          height: cellHeight,
          fill: '#ffffff',
          stroke: strokeColor,
          strokeWidth: 1,
        });
        (cell as any).cellRow = i;
        (cell as any).cellCol = j;
        tableObjects.push(cell);

        // Create text for the cell
        const cellText = new IText('', {
          left: j * cellWidth + 4,
          top: i * cellHeight + 10,
          fontSize: 12,
          fill: '#000000',
          fontFamily: 'Arial',
          selectable: false,
          evented: false,
        });
        (cellText as any).cellRow = i;
        (cellText as any).cellCol = j;
        (cellText as any).isCellText = true;
        tableObjects.push(cellText);
      }
    }

    const table = new Group(tableObjects, {
      left: 100,
      top: 100,
      selectable: true,
      evented: true,
      subTargetCheck: true,
    });

    // Mark as table with metadata
    (table as any).isTable = true;
    (table as any).tableId = tableId;
    (table as any).tableRows = rows;
    (table as any).tableCols = cols;
    (table as any).cellWidth = cellWidth;
    (table as any).cellHeight = cellHeight;

    canvas.add(table);
    canvas.setActiveObject(table);
    canvas.renderAll();

    toast.success(t('whiteboard.table.clickToEdit'));
  }, [canvas, strokeColor, t]);

  // Handle double-click on table to edit cells
  useEffect(() => {
    if (!canvas) return;

    const handleDoubleClick = (e: any) => {
      const target = e.target;
      if (!target || !(target as any).isTable) return;

      const table = target as Group;
      const tableId = (table as any).tableId;
      const cellWidth = (table as any).cellWidth || 100;
      const cellHeight = (table as any).cellHeight || 36;
      const rows = (table as any).tableRows;
      const cols = (table as any).tableCols;

      // Get the table's bounding rect to find its actual position
      const tableBounds = table.getBoundingRect();
      const tableActualLeft = tableBounds.left;
      const tableActualTop = tableBounds.top;

      // Get click position from the mouse event directly
      const canvasEl = canvas.getElement();
      const canvasRect = canvasEl.getBoundingClientRect();
      const mouseX = e.e.clientX - canvasRect.left;
      const mouseY = e.e.clientY - canvasRect.top;

      // Calculate which cell was clicked
      const relativeX = mouseX - tableActualLeft;
      const relativeY = mouseY - tableActualTop;

      const col = Math.floor(relativeX / cellWidth);
      const row = Math.floor(relativeY / cellHeight);

      if (row < 0 || row >= rows || col < 0 || col >= cols) return;

      // Get existing cell data
      const tableData = tableCellDataRef.current.get(tableId);
      const cellKey = `${row}_${col}`;
      const existingText = tableData?.get(cellKey) || '';

      // Calculate cell position on screen
      const cellScreenX = canvasRect.left + tableActualLeft + col * cellWidth;
      const cellScreenY = canvasRect.top + tableActualTop + row * cellHeight;

      // Create input element
      const input = document.createElement('input');
      input.type = 'text';
      input.value = existingText;
      input.style.cssText = `
        position: fixed;
        left: ${cellScreenX + 1}px;
        top: ${cellScreenY + 1}px;
        width: ${cellWidth - 2}px;
        height: ${cellHeight - 2}px;
        font-size: 12px;
        font-family: Arial, sans-serif;
        text-align: center;
        border: 2px solid #0d9488;
        border-radius: 2px;
        outline: none;
        padding: 0 4px;
        box-sizing: border-box;
        background: #ffffff;
        color: #000000;
        z-index: 10000;
      `;

      document.body.appendChild(input);
      input.focus();
      input.select();

      const saveAndClose = () => {
        const newText = input.value;

        // Save to data store
        if (!tableCellDataRef.current.has(tableId)) {
          tableCellDataRef.current.set(tableId, new Map());
        }
        tableCellDataRef.current.get(tableId)!.set(cellKey, newText);

        // Update the IText in the group - truncate display if too long, but store full text
        const displayText = newText.length > 12 ? newText.substring(0, 11) + '…' : newText;
        const objects = table.getObjects();
        for (const obj of objects) {
          if (
            (obj as any).isCellText &&
            (obj as any).cellRow === row &&
            (obj as any).cellCol === col
          ) {
            (obj as IText).set('text', displayText);
            // Store full text for AI submission
            (obj as any).fullText = newText;
            break;
          }
        }

        canvas.renderAll();
        input.remove();
      };

      input.addEventListener('blur', saveAndClose);
      input.addEventListener('keydown', (evt) => {
        if (evt.key === 'Enter') {
          evt.preventDefault();
          input.blur();
        }
        if (evt.key === 'Escape') {
          input.value = existingText;
          input.blur();
        }
        if (evt.key === 'Tab') {
          evt.preventDefault();
          input.blur();

          // Calculate next cell
          let nextCol = evt.shiftKey ? col - 1 : col + 1;
          let nextRow = row;
          if (nextCol >= cols) {
            nextCol = 0;
            nextRow = row + 1;
          } else if (nextCol < 0) {
            nextCol = cols - 1;
            nextRow = row - 1;
          }

          // Open next cell if valid
          if (nextRow >= 0 && nextRow < rows) {
            setTimeout(() => {
              const nextCellKey = `${nextRow}_${nextCol}`;
              const nextExistingText =
                tableCellDataRef.current.get(tableId)?.get(nextCellKey) || '';

              const updatedBounds = table.getBoundingRect();
              const nextCellScreenX = canvasRect.left + updatedBounds.left + nextCol * cellWidth;
              const nextCellScreenY = canvasRect.top + updatedBounds.top + nextRow * cellHeight;

              const nextInput = document.createElement('input');
              nextInput.type = 'text';
              nextInput.value = nextExistingText;
              nextInput.style.cssText = `
                position: fixed;
                left: ${nextCellScreenX + 1}px;
                top: ${nextCellScreenY + 1}px;
                width: ${cellWidth - 2}px;
                height: ${cellHeight - 2}px;
                font-size: 12px;
                font-family: Arial, sans-serif;
                text-align: center;
                border: 2px solid #0d9488;
                border-radius: 2px;
                outline: none;
                padding: 0 4px;
                box-sizing: border-box;
                background: #ffffff;
                color: #000000;
                z-index: 10000;
              `;

              document.body.appendChild(nextInput);
              nextInput.focus();
              nextInput.select();

              const saveNextAndClose = () => {
                const text = nextInput.value;
                if (!tableCellDataRef.current.has(tableId)) {
                  tableCellDataRef.current.set(tableId, new Map());
                }
                tableCellDataRef.current.get(tableId)!.set(nextCellKey, text);

                const displayText = text.length > 12 ? text.substring(0, 11) + '…' : text;
                const objs = table.getObjects();
                for (const obj of objs) {
                  if (
                    (obj as any).isCellText &&
                    (obj as any).cellRow === nextRow &&
                    (obj as any).cellCol === nextCol
                  ) {
                    (obj as IText).set('text', displayText);
                    // Store full text for AI submission
                    (obj as any).fullText = text;
                    break;
                  }
                }

                canvas.renderAll();
                nextInput.remove();
              };

              nextInput.addEventListener('blur', saveNextAndClose);
              nextInput.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === 'Escape') {
                  nextInput.blur();
                }
              });
            }, 50);
          }
        }
      });
    };

    canvas.on('mouse:dblclick', handleDoubleClick);

    return () => {
      canvas.off('mouse:dblclick', handleDoubleClick);
    };
  }, [canvas]);

  const downloadCanvas = useCallback(() => {
    if (!canvas) return;

    const objects = canvas.getObjects();
    const nonEraserObjects = objects.filter((obj) => !(obj as any).isEraserPath);

    if (nonEraserObjects.length === 0) {
      toast.error(t('whiteboard.download.canvasEmpty'));
      return;
    }

    const currentBg = canvas.backgroundColor;

    try {
      canvas.backgroundColor = '#ffffff';
      canvas.renderAll();

      // Simply export the entire canvas without any cropping
      const dataURL = canvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: 2,
        enableRetinaScaling: false,
      });

      const link = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      link.download = `${t('whiteboard.download.fileName')}-${timestamp}.png`;
      link.href = dataURL;
      link.click();

      toast.success(t('whiteboard.download.downloadSuccess'));
    } catch (error) {
      console.error('Error downloading canvas:', error);
      toast.error(t('whiteboard.download.downloadFailed'));
    } finally {
      canvas.backgroundColor = currentBg;
      canvas.renderAll();
    }
  }, [canvas, t]);

  const handleZoomIn = useCallback(
    (zoom: number, setZoom: (z: number) => void) => {
      // Zoom functionality disabled
      return;
    },
    [canvas]
  );

  const handleZoomOut = useCallback(
    (zoom: number, setZoom: (z: number) => void) => {
      // Zoom functionality disabled
      return;
    },
    [canvas]
  );

  const resetZoom = useCallback(
    (setZoom: (z: number) => void) => {
      // Zoom functionality disabled
      return;
    },
    [canvas]
  );

  return {
    deleteSelected,
    duplicateSelected,
    clearCanvas,
    insertMathSymbol,
    createTable,
    downloadCanvas,
    handleZoomIn,
    handleZoomOut,
    resetZoom,
  };
};
