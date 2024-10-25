import Image from "next/image";
import { Panel } from "primereact/panel";
import "../../styles/form-fields/form-panel.css";

type panelElementProps = {
    panelContent: React.ReactNode;
    panelTitle: string;
    collapsed: boolean;
  };

export default function FormPanel({ panelTitle, panelContent, collapsed }: panelElementProps) {
    return (<>
        <Panel headerTemplate={(options) => {
            const isOpen = !options.collapsed;
            return (
                <div
                className={`form_panel_header ${panelTitle ? "" : "hidden"}`}
                    onClick={options.onTogglerClick}
                >
                    <h2 className="form_group_title">{panelTitle}</h2>
                    <div
                        className={`form_panel_icon ${isOpen ? "icon_open" : ""}`}
                    >
                        <Image src="/form_icons/form_panel_icon.svg" width={10} height={6} alt="" />
                    </div>
                </div>
            );
        }}
            toggleable
            collapsed={collapsed}
            className="form_group_panel" >{panelContent}</Panel></>)
}