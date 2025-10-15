import Image from "next/image";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";

interface QuantitySelectorProps {
    value: number;
    setValue: (value: number) => void;
}

export default function QuantitySelector({ value, setValue }: QuantitySelectorProps) {

    const handleMinus = () => {
        if (value <= 1) {
            return
        }
        else {
            setValue(value - 1)
        }
    }
    const handlePlus = () => {

        setValue(value + 1)
    }

    const handleInputChange = (value: number | null) => {
        console.log(value)
        if(!value || value < 1){
            setValue(1)
        }
        else{
            setValue(value)
        }
    }

    return (
        <div className="quantity_selector_wrapper">
            <Button icon={(<Image src="/buy-component/minus_icon_black.svg" width={16} height={16} alt="Minus Icon" />)} disabled={value <= 1} onClick={() => handleMinus()} />
            <InputNumber id="quantity" value={value} min={1} onChange={(e) => handleInputChange(e.value)} placeholder="1" />
            <Button icon={(<Image src="/buy-component/plus_icon_black.svg" width={16} height={16} alt="Plus Icon" />)} onClick={() => handlePlus()} />
        </div>
    )
}