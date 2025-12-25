import React from 'react';
import { FolderClosed } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DragDropOverlayProps {
  isDragOver: boolean;
  className?: string;
  title?: string;
  description?: string;
}

const DragDropOverlay: React.FC<DragDropOverlayProps> = ({
  isDragOver,
  title = 'Add files',
  description = 'Drop any files here to add them to your message',
  className,
}) => {
  return (
    <div
      role="presentation"
      className={cn(
        'inset-0 z-30 flex items-center justify-center bg-background/95 transition-opacity duration-75 absolute pl-3 pointer-events-none opacity-0',
        isDragOver
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none',
        className,
      )}
    >
      <div className="flex flex-col items-center justify-center gap-2 px-20 py-10">
        <FolderClosed className="shrink-0 h-10 w-10" />
        <h1 className="text-center text-xl font-medium">{title}</h1>
        <p className="text-center text-muted-foreground">{description}</p>
      </div>
    </div>
  );
};

export default DragDropOverlay;
