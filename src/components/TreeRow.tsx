import React, { forwardRef } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { DraggableAttributes } from '@dnd-kit/core';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { getIndentStyle } from '../utils/indent';
import { useLayout, useLayoutDensity } from '../contexts/LayoutDensityContext';

/** Circular hover actions inherit the row colour so they sit on any Space background. */
export const TREE_ROW_ACTION_BUTTON_CLASS =
  'flex h-6 w-6 items-center justify-center rounded-full text-current transition-colors hover:bg-foreground/15';

export interface TreeRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  depth: number;
  title: React.ReactNode;
  tooltip?: string;
  icon?: React.ReactNode;
  isExpanded?: boolean;
  hasChildren?: boolean;
  onToggle?: (e: React.MouseEvent) => void;
  isActive?: boolean;
  isSelected?: boolean;
  isHighlighted?: boolean;
  isDragging?: boolean;
  disableHoverBorder?: boolean;
  leadingIndicator?: React.ReactNode;
  indicators?: React.ReactNode;
  actions?: React.ReactNode;
  badges?: React.ReactNode;
  /** Open-tab dot, centered on the close button and faded out on hover. */
  openIndicator?: boolean;
  children?: React.ReactNode;
  hideIcon?: boolean;
  dndAttributes?: DraggableAttributes;
  dndListeners?: SyntheticListenerMap;
}

export const TreeRow = forwardRef<HTMLDivElement, TreeRowProps>(({
  depth,
  title,
  tooltip,
  icon,
  isExpanded,
  hasChildren,
  onToggle,
  isActive,
  isSelected,
  isHighlighted,
  isDragging,
  disableHoverBorder,
  leadingIndicator,
  indicators,
  actions,
  badges,
  openIndicator,
  children,
  hideIcon,
  dndAttributes,
  dndListeners,
  className,
  style,
  ...props
}, ref) => {
  const layout = useLayout();
  const density = useLayoutDensity();

  return (
    <div
      ref={ref}
      {...props}
      {...dndAttributes}
      {...dndListeners}
      title={tooltip}
      className={clsx(
        'group relative mx-1 flex cursor-default select-none items-center rounded-lg pr-0.5 outline-none transition-colors',
        layout.ROW_HEIGHT_CLASS,
        isSelected && 'shell-selected text-foreground',
        isActive && !isSelected && 'shell-active text-foreground',
        !isActive && !isSelected && !disableHoverBorder && 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
        !isActive && !isSelected && disableHoverBorder && 'text-muted-foreground',
        !isActive && !isSelected && isHighlighted && 'bg-muted',
        isDragging && 'opacity-50',
        className
      )}
      style={{
        ...getIndentStyle(depth, density),
        ...style,
      }}
    >
      {children}

      {/* Left accent bar stays on the live tab even when the row is selected */}
      {isActive && (
        <div className="absolute bottom-1 left-0 top-1 w-[3px] rounded-full bg-teal-400" />
      )}

      {/* Indent guides for each ancestor level so nested folders keep a continuous line */}
      {depth > 0 && Array.from({ length: depth }, (_, level) => (
        <div
          key={level}
          className="pointer-events-none absolute bottom-0 top-0 w-px bg-border"
          style={{ left: `${layout.BASE_PADDING_LEFT + level * layout.INDENT_STEP + 10}px` }}
        />
      ))}

      {leadingIndicator && (
        <div className="absolute left-2 top-1/2 flex -translate-y-1/2 items-center"
            style={{ width: layout.CHEVRON_WIDTH }}
        >
          {leadingIndicator}
        </div>
      )}

      <div
        className="flex h-full shrink-0 items-center justify-center"
        style={{ width: layout.CHEVRON_WIDTH }}
      >
        {hasChildren && (
          <button
            type="button"
            aria-label={isExpanded ? "Collapse" : "Expand"}
            aria-expanded={isExpanded}
            className="flex h-full w-full cursor-pointer items-center justify-center border-0 bg-transparent hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onToggle?.(e);
            }}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        )}
      </div>

      {hideIcon ? (
        <div className="shrink-0" style={{ width: 0 }} />
      ) : (
        <div
          className="flex shrink-0 items-center justify-center"
          style={{ width: layout.ICON_WIDTH, marginRight: layout.GAP }}
        >
          {icon}
        </div>
      )}

      {indicators && (
        <div className="mr-1 flex shrink-0 items-center gap-1">
          {indicators}
        </div>
      )}

      <div className={clsx(
        "min-w-0 flex-1 truncate",
        isActive && "font-medium text-teal-700 underline decoration-teal-500/80 underline-offset-2 dark:text-teal-300"
      )}>
        {title}
      </div>

      {badges && (
        <div className="ml-2 flex shrink-0 items-center gap-1">
          {badges}
        </div>
      )}

      {(actions || openIndicator) && (
        <div
          className={clsx(
            "relative ml-auto flex h-6 shrink-0 items-center justify-end",
            // Keep the idle slot the size of the close circle so the open-tab dot can sit on it
            openIndicator && "w-6"
          )}
        >
          {actions && (
            <div
              className={clsx(
                "flex items-center transition-opacity duration-150 ease-out",
                openIndicator
                  ? "absolute right-0 top-0 opacity-0 group-hover:opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              )}
            >
              {actions}
            </div>
          )}
          {openIndicator && (
            <span
              className="pointer-events-none absolute right-0 top-0 flex h-6 w-6 items-center justify-center transition-opacity duration-150 ease-out group-hover:opacity-0"
              title="Tab open"
              aria-label="Tab open"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
            </span>
          )}
        </div>
      )}
    </div>
  );
});

TreeRow.displayName = 'TreeRow';
