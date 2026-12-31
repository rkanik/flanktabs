import React from 'react';
import clsx from 'clsx';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as ContextMenu from './menu/ContextMenu';
import { Space, useSpacesContext } from '../contexts/SpacesContext';
import { GROUP_COLORS, getHexColorStyle } from '../utils/groupColors';
import { getIcon } from '../utils/spaceIcons';
import { SpaceContextMenuContent } from './SpaceContextMenuContent';
import { createSpaceDragData, DropData, DropPosition, DragFormat, acceptsFormats } from '../types/dragDrop';
import { useSpaceRootActions } from '../contexts/SpaceRootActionsContext';
import { useBookmarks } from '../hooks/useBookmarks';

/**
 * Shared visual component for space icon rendering.
 * Used by both SpaceIcon and SpaceOverlay (drag overlay) for consistent appearance.
 */
interface SpaceIconVisualProps
{
  icon: string;
  color: string;
  isActive?: boolean;
  className?: string;
}

export const SpaceIconVisual: React.FC<SpaceIconVisualProps> = ({
  icon,
  color,
  isActive = false,
  className,
}) =>
{
  const colorStyle = GROUP_COLORS[color];

  if (colorStyle)
  {
    // Chrome color name path - use Tailwind classes
    return (
      <div
        className={clsx(
          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
          isActive ? colorStyle.badge : colorStyle.bg,
          className
        )}
      >
        <span
          className={clsx(
            "flex items-center justify-center",
            isActive ? "text-white dark:text-black" : colorStyle.text
          )}
        >
          {getIcon(icon, 14, isActive)}
        </span>
      </div>
    );
  }

  // Hex color path - use inline styles
  const hexStyle = getHexColorStyle(color);
  return (
    <div
      className={clsx(
        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
        className
      )}
      style={{ backgroundColor: isActive ? hexStyle.badge : hexStyle.bg }}
    >
      <span
        className="flex items-center justify-center"
        style={{ color: isActive ? 'white' : hexStyle.text }}
      >
        {getIcon(icon, 14, isActive)}
      </span>
    </div>
  );
};

interface SpaceIconProps
{
  space: Space;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCloseAllTabs?: () => void;
  isAllSpace?: boolean;
  isDraggable?: boolean;
  isDropTarget?: boolean;
  dropPosition?: DropPosition;
}

export const SpaceIcon: React.FC<SpaceIconProps> = ({
  space,
  index,
  isActive,
  onClick,
  onEdit,
  onDelete,
  onCloseAllTabs,
  isAllSpace = false,
  isDraggable = false,
  isDropTarget = false,
  dropPosition,
}) =>
{
  const spaceId = `space-${space.id}`;
  const { allSpaceBgColor, setSpaceBackground } = useSpacesContext();
  const { actions: spaceRootActions } = useSpaceRootActions();
  const { findFolderBySegments } = useBookmarks();
  const currentBgHex = isAllSpace ? allSpaceBgColor : (space.bgColor ?? '');
  const spaceFolderId = (!isAllSpace && space.bookmarkFolderSegments?.length)
    ? findFolderBySegments(space.bookmarkFolderSegments)?.id
    : undefined;
  // Folder actions belong to the active space tree; hide them on other space icons
  const folderActions = (isActive && spaceFolderId && spaceRootActions?.folderId === spaceFolderId)
    ? spaceRootActions
    : null;

  // useSortable combines draggable + droppable
  // The data object includes BOTH drag data AND drop data
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: spaceId,
    data: {
      // Drag data (for when this item is being dragged)
      ...createSpaceDragData(space.id, space.name, space.icon, space.color),
      // Drop data (for when items are dropped onto this)
      zone: 'spaceBar',
      targetId: space.id,
      canAccept: acceptsFormats(DragFormat.SPACE, DragFormat.TAB, DragFormat.URL),
      isHorizontal: true,
      // TAB/URL drops go "into" the space; SPACE drops are before/after for reordering
      isContainerForFormat: (format: DragFormat) =>
        format === DragFormat.TAB || format === DragFormat.URL,
      index,
    } as DropData,
    disabled: !isDraggable,
  });

  // Apply transform style for sortable animation
  const style = isDraggable ? {
    transform: CSS.Transform.toString(transform),
    transition,
  } : undefined;

  const iconButton = (
    <button
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      title={space.name}
      data-space-id={space.id}
      data-space-button="true"
      data-dnd-id={spaceId}
      className={clsx(
        "relative",
        "hover:scale-105 focus:outline-none",
        !isActive && "hover:opacity-80",
        isDropTarget && (dropPosition === 'into' || dropPosition === 'intoFirst') &&
          "ring-2 ring-blue-500 rounded scale-125 shadow-lg shadow-blue-500/50"
      )}
      {...(isDraggable ? { ...attributes, ...listeners } : {})}
    >
      {isAllSpace ? (
        <div
          className={clsx(
            "h-8 min-w-8 rounded-lg px-2 flex items-center justify-center flex-shrink-0",
            isActive
              ? "bg-muted text-foreground"
              : "bg-transparent text-muted-foreground"
          )}
        >
          <span className="text-[11px] font-semibold">
            All
          </span>
        </div>
      ) : (
        <SpaceIconVisual
          icon={space.icon}
          color={space.color}
          isActive={isActive}
        />
      )}
    </button>
  );

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>
        {iconButton}
      </ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Content>
          <SpaceContextMenuContent
            isAllSpace={isAllSpace}
            currentBgHex={currentBgHex}
            onPickBg={(hex) => setSpaceBackground(space.id, hex)}
            onEdit={onEdit}
            onDelete={onDelete}
            onCloseAllTabs={onCloseAllTabs}
            folderActions={folderActions}
          />
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
};
