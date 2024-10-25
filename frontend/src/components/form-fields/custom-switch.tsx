import { InputSwitch } from "primereact/inputswitch";
import { useState } from "react";
import "../../styles/form-fields/custom-switch.css";

export default function SwitchElement() {
    // State to manage switch value
    const [checked, setChecked] = useState(false);

    // Function to handle switch change
    const handleSwitchChange = (e: any) => {
        setChecked(e.value); // Update the state with the switch value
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
