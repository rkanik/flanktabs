import React from 'react';
import { SpaceEditDialog } from './SpaceEditDialog';
import { SpaceDeleteDialog } from './SpaceDeleteDialog';
import { Space, useSpacesContext } from '../contexts/SpacesContext';
import { UndoableAction } from '../actions/types';
import { DeleteSpaceAction } from '../actions/deleteSpaceAction';
import { useBookmarkTabsContext } from '../contexts/BookmarkTabsContext';

interface SpaceDialogsProps
{
  showEditDialog: boolean;
  spaceToEdit: Space | null;
  onCloseEditDialog: () => void;

  showDeleteDialog: boolean;
  spaceToDelete: Space | null;
  onCloseDeleteDialog: () => void;

  onPerformAction?: (action: UndoableAction) => Promise<void>;
  /** Global Settings sidebar bg hex — seeds space override when unchecking Follow global. */
  globalSidebarBgColor: string;
}

export const SpaceDialogs: React.FC<SpaceDialogsProps> = ({
  showEditDialog,
  spaceToEdit,
  onCloseEditDialog,
  showDeleteDialog,
  spaceToDelete,
  onCloseDeleteDialog,
  onPerformAction,
  globalSidebarBgColor,
}) =>
{
  const { spaces, createSpace, updateSpace, setActiveSpaceId, windowId } = useSpacesContext();
  const { getItemKeyForTab, restoreItemAssociation } = useBookmarkTabsContext();

  const handleSaveSpace = async (spaceData: {
    name: string;
    icon: string;
    color: string;
    bookmarkFolderPath: string;
    bookmarkFolderSegments: string[];
    followGlobalBg: boolean;
    bgColor: string;
  }) =>
  {
    if (spaceToEdit)
    {
      // Edit mode — clear bgColor when following global
      updateSpace(spaceToEdit.id, {
        name: spaceData.name,
        icon: spaceData.icon,
        color: spaceData.color,
        bookmarkFolderPath: spaceData.bookmarkFolderPath,
        bookmarkFolderSegments: spaceData.bookmarkFolderSegments,
        followGlobalBg: spaceData.followGlobalBg,
        bgColor: spaceData.followGlobalBg ? undefined : spaceData.bgColor,
      });
    }
    else
    {
      // Create mode
      const newSpace = createSpace(
        spaceData.name,
        spaceData.icon,
        spaceData.color,
        spaceData.bookmarkFolderPath,
        spaceData.bookmarkFolderSegments,
        spaceData.followGlobalBg,
        spaceData.followGlobalBg ? undefined : spaceData.bgColor
      );
      // Switch to the newly created space
      setActiveSpaceId(newSpace.id);
    }
  };

  const handleDeleteSpace = () =>
  {
    if (!spaceToDelete || !windowId) return;

    const action = new DeleteSpaceAction(
      spaceToDelete.id,
      () => spaces,
      windowId,
      getItemKeyForTab,
      restoreItemAssociation
    );
    if (onPerformAction)
    {
      onPerformAction(action);
    }
    else
    {
      action.do();
    }
    // Switch to "All" space after deletion
    setActiveSpaceId('all');
  };

  return (
    <>
      <SpaceEditDialog
        isOpen={showEditDialog}
        space={spaceToEdit}
        existingSpaces={spaces}
        onClose={onCloseEditDialog}
        onSave={handleSaveSpace}
        globalSidebarBgColor={globalSidebarBgColor}
      />

      <SpaceDeleteDialog
        isOpen={showDeleteDialog}
        space={spaceToDelete}
        onClose={onCloseDeleteDialog}
        onConfirm={handleDeleteSpace}
      />
    </>
  );
};
