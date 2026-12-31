import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import clsx from 'clsx';
import { useUnifiedDnd } from '../contexts/UnifiedDndContext';
import {
  DragFormat,
  DropData,
  acceptsFormatsIf,
  getPrimaryItem,
} from '../types/dragDrop';
import { ExternalDropTarget } from './TabList';

export const SPACE_ROOT_LIST_DROP_ID = 'bookmark-space-root';
export const SPACE_ROOT_TITLE_DROP_ID = 'bookmark-space-root-title';

export const isSpaceRootDropId = (id: string | null | undefined): boolean =>
  id === SPACE_ROOT_LIST_DROP_ID || id === SPACE_ROOT_TITLE_DROP_ID;

interface SpaceRootDropSurfaceProps
{
  droppableId: string;
  folderId: string;
  children?: React.ReactNode;
  className?: string;
  externalDropTarget?: ExternalDropTarget | null;
}

export const SpaceRootDropSurface: React.FC<SpaceRootDropSurfaceProps> = ({
  droppableId,
  folderId,
  children,
  className,
  externalDropTarget,
}) =>
{
  const { overId } = useUnifiedDnd();

  const { setNodeRef } = useDroppable({
    id: droppableId,
    data: {
      zone: 'bookmarkTree',
      targetId: folderId,
      canAccept: acceptsFormatsIf(
        [DragFormat.BOOKMARK, DragFormat.TAB_GROUP, DragFormat.TAB, DragFormat.URL],
        (dragData, format) =>
        {
          // Can't drop the space folder onto itself
          const primaryItem = getPrimaryItem(dragData);
          if (format === DragFormat.BOOKMARK && primaryItem?.bookmark?.bookmarkId === folderId)
          {
            return false;
          }
          return true;
        }
      ),
      isFolder: true,
      isExpanded: true,
      forceDropPosition: 'into',
    } as DropData,
  });

  const isInternalOver = overId === droppableId;
  const isExternalOver = externalDropTarget?.bookmarkId === folderId
    && externalDropTarget.position === 'into';
  const isDropOver = isInternalOver || isExternalOver;

  return (
    <div
      ref={setNodeRef}
      data-dnd-id={droppableId}
      data-space-root-drop="true"
      className={clsx(
        className,
        isDropOver && 'rounded-lg ring-2 ring-blue-500 bg-blue-100/40 dark:bg-blue-900/30'
      )}
    >
      {children}
    </div>
  );
};
