import { useEffect, useState } from "react";
import { Button } from "primereact/button";
import "@/styles/render-field/button-primary.css";
import Image from "next/image";

type ButtonPrimaryProps = {
    textColor?: string;
    backgroundColor?: string;
    iconUrl?: string;
    value: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export default function ButtonPrimaryBlack({
    textColor = "white",
    backgroundColor = "#2B2B2B",
    iconUrl,
    value,
    onClick
}: ButtonPrimaryProps) {

    return (
        <Button
            className="custom_button_primary"
            style={{ color: textColor, backgroundColor: backgroundColor }}
            onClick={onClick}
        >
            <div>{value}</div>
            {iconUrl && (
                <img src={iconUrl} width={16} height={16} alt={value} />
            )}
        </Button>
    );
}
