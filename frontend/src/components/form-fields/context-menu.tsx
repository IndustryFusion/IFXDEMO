import React, { useRef } from 'react';
import Image from 'next/image';
import { ContextMenu } from 'primereact/contextmenu';
import '@/styles/render-field/context-menu.css';

interface ContextMenuElementProps {
  onCreateNewDraft: () => void;
  onDeleteDraft: () => void;
  isDraftSelected: boolean;
}

export default function ContextMenuElement({
  onCreateNewDraft,
  onDeleteDraft,
  isDraftSelected,
}: ContextMenuElementProps) {
  const cm = useRef<any>(null);

  const items = [
    { label: 'Copy', icon: 'pi pi-copy' },
    { label: 'Rename', icon: 'pi pi-file-edit' },
    {
      label: 'As New Draft',
      icon: 'pi pi-plus',
      command: onCreateNewDraft, 
      disabled: !isDraftSelected,
    },
    {
      label: 'Delete Draft',
      icon: 'pi pi-trash',
      command: onDeleteDraft,
      disabled: !isDraftSelected,
    },
  ];

  const handleLeftClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (cm.current) cm.current.show(e);
  };

  return (
    <>
      <div className="context_menu_wrapper" onClick={handleLeftClick}>
        <Image src="/render-form/context_menu_icon.svg" width={24} height={6} alt="context_menu_icon" />
      </div>
      <ContextMenu model={items} ref={cm} />
    </>
  );
}
