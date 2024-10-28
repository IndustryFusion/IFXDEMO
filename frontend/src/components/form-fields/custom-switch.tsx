import { InputSwitch } from "primereact/inputswitch";
import { useState } from "react";
import "../../styles/form-fields/custom-switch.css";

export default function SwitchElement() {
    const [checked, setChecked] = useState(false);
    const handleSwitchChange = (e: any) => {
        setChecked(e.value);
    };

    return (
        <>
            <div className="custom_switch_wrapper">
                <InputSwitch checked={checked} onChange={handleSwitchChange} className="custom_switch"/>
                <div className="switch_value">
                    {checked ? "On" : "Off"}
                </div>
            </div>
        </>
    );
}
