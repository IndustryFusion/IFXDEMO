import { useEffect, useState } from "react";
import { Button } from "primereact/button";
import "../../styles/form-fields/button-primary.css";
import Image from "next/image";

type ButtonPrimaryProps = {
    textColor?: string;
    backgroundColor?: string;
    iconUrl?: string;
    value: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export default function ButtonPrimary({
    textColor = "white",
    backgroundColor = "#3874C9",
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
                <Image src={iconUrl} width={16} height={16} alt={value} />
            )}
        </Button>
    );
}
