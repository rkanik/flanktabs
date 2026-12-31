import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFontSize } from '../contexts/FontSizeContext';
import {
  Dialog as ShadcnDialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
  footer?: ReactNode;
  zIndex?: number;
}

export const Dialog = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-xs',
  footer,
  zIndex = 50,
}: DialogProps) =>
{
  const fontSize = useFontSize();

  return (
    <ShadcnDialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        hideClose
        className={cn(
          'flex max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden bg-popover p-0 text-popover-foreground',
          maxWidth
        )}
        style={{ fontSize: `${fontSize}px`, zIndex }}
        overlayStyle={{ zIndex }}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border p-3 text-left">
          <DialogTitle className="text-base font-medium">{title}</DialogTitle>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X size={16} />
          </button>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>
        {footer && (
          <DialogFooter className="flex-shrink-0 sm:space-x-0">
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </ShadcnDialog>
  );
};
