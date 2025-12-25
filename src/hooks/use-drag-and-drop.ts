import { useCallback, useMemo, useState } from 'react';

interface UseDragAndDropProps {
  onFilesDropped: (files: File[]) => void;
}

export const useDragAndDrop = ({ onFilesDropped }: UseDragAndDropProps) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set isDragOver to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    // Filter out non-file items and validate file types
    const validFiles = files.filter(file => file instanceof File && file.size > 0);
    if (validFiles.length > 0) {
      onFilesDropped(validFiles);
    }
  }, [onFilesDropped]);

  // Memoize the drag handlers object to prevent unnecessary re-renders
  const dragHandlers = useMemo(() => ({
    onDragEnter: handleDragEnter,
    onDragLeave: handleDragLeave,
    onDragOver: handleDragOver,
    onDrop: handleDrop,
  }), [handleDragEnter, handleDragLeave, handleDragOver, handleDrop]);

  return {
    isDragOver,
    dragHandlers,
  };
};
