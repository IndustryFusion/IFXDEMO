import Image from "next/image";
import "../../styles/form-fields/info.css";
import { Button } from "primereact/button";

type infoElementProps = {
    position: "top" | "bottom" | "left" | "right" | "mouse";
    content: string;
};

export default function InfoElement({ position, content }: infoElementProps) {
    return (
        <>
            <Button className="info_button" tooltip={content} tooltipOptions={{ event: 'focus', position: position, className: 'custom_tooltip' }}>
                <Image src="/form_icons/info_icon.svg" width={12} height={12} alt="" />
            </Button>
        </>

    )
}