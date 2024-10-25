import Image from "next/image";
import React, { useRef } from 'react';
import "../../styles/form-fields/context-menu.css";
import { ContextMenu } from "primereact/contextmenu";

export default function ContextMenuElement() {
  const cm = useRef<any>(null);

  const items = [
    { label: 'Copy', icon: 'pi pi-copy' },
    { label: 'Rename', icon: 'pi pi-file-edit' }
  ];

  const handleLeftClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    cm.current.show(e);
  };

  return (
    <>
      <div className="context_menu_wrapper" onClick={handleLeftClick}>
        <Image src="/form_icons/context_menu_icon.svg" width={24} height={6} alt="context_menu_icon" />
      </div>
      <ContextMenu model={items} ref={cm} className="custom_context_menu"/>
    </>
  );
}
