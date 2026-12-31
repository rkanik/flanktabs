import React from 'react';
import * as ContextMenu from './menu/ContextMenu';
import {
  Pencil,
  X,
  Trash2,
  FolderPlus,
  FilePlus,
  ArrowDownAZ,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { SpaceColorPickers } from './SpaceColorPickers';
import { SpaceRootActions } from '../contexts/SpaceRootActionsContext';

interface SpaceContextMenuContentProps
{
  isAllSpace: boolean;
  currentBgHex: string;
  onPickBg: (hex: string) => void;
  currentAccent?: string;
  onPickAccent?: (color: string) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCloseAllTabs?: () => void;
  folderActions?: SpaceRootActions | null;
}

export const SpaceContextMenuContent: React.FC<SpaceContextMenuContentProps> = ({
  isAllSpace,
  currentBgHex,
  onPickBg,
  currentAccent,
  onPickAccent,
  onEdit,
  onDelete,
  onCloseAllTabs,
  folderActions,
}) =>
{
  if (isAllSpace)
  {
    return (
      <>
        <SpaceColorPickers
          currentBgHex={currentBgHex}
          onPickBg={onPickBg}
          showAccent={false}
        />
        <ContextMenu.Separator />
        <ContextMenu.Item onSelect={onCloseAllTabs}>
          <X size={14} className="mr-2 flex-shrink-0" /> Close All Tabs
        </ContextMenu.Item>
      </>
    );
  }

  return (
    <>
      {folderActions && (
        <>
          <ContextMenu.Item onSelect={folderActions.createFolder}>
            <FolderPlus size={14} className="mr-2 flex-shrink-0" /> New Folder
          </ContextMenu.Item>
          <ContextMenu.Item onSelect={folderActions.createBookmark}>
            <FilePlus size={14} className="mr-2 flex-shrink-0" /> New Bookmark
          </ContextMenu.Item>
          <ContextMenu.Item onSelect={folderActions.expandAll}>
            <span className="w-[14px] mr-2" /> Expand All
          </ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item onSelect={folderActions.sortByName}>
            <ArrowDownAZ size={14} className="mr-2 flex-shrink-0" /> Sort by Name
          </ContextMenu.Item>
          <ContextMenu.Item onSelect={folderActions.sortByDate}>
            <Calendar size={14} className="mr-2 flex-shrink-0" /> Sort by Date
          </ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item onSelect={folderActions.openAllTabs}>
            <ExternalLink size={14} className="mr-2 flex-shrink-0" /> Open All Tabs
          </ContextMenu.Item>
          <ContextMenu.Item onSelect={folderActions.openAllTabsInNewWindow}>
            <ExternalLink size={14} className="mr-2 flex-shrink-0" /> Open All Tabs in New Window
          </ContextMenu.Item>
          <ContextMenu.Separator />
        </>
      )}

      <ContextMenu.Item onSelect={onEdit}>
        <Pencil size={14} className="mr-2 flex-shrink-0" /> Edit
      </ContextMenu.Item>

      <ContextMenu.Separator />

      <SpaceColorPickers
        currentBgHex={currentBgHex}
        onPickBg={onPickBg}
        currentAccent={currentAccent}
        onPickAccent={onPickAccent}
        showAccent={!!onPickAccent}
      />

      <ContextMenu.Separator />

      <ContextMenu.Item onSelect={onCloseAllTabs}>
        <X size={14} className="mr-2 flex-shrink-0" /> Close All Tabs In Space
      </ContextMenu.Item>

      <ContextMenu.Separator />

      <ContextMenu.Item danger onSelect={onDelete}>
        <Trash2 size={14} className="mr-2 flex-shrink-0" /> Delete
      </ContextMenu.Item>
    </>
  );
};
