import { InputSwitch } from "primereact/inputswitch";
import "@/styles/render-field/custom-switch.css";

interface SwitchElementProps {
  checked: boolean;
  onChange: (e: any) => void;
}

export default function SwitchElement({ checked, onChange }: SwitchElementProps) {
    const handleSwitchChange = (e: any) => {
        console.log('Switch Change Event:', {
            rawEvent: e,
            newValue: e.value,
            currentCheckedState: checked,
            timestamp: new Date().toISOString()
        });
        onChange(e);
    };

    return (
        <div className="custom_switch_wrapper">
            <InputSwitch 
                checked={checked} 
                onChange={handleSwitchChange} 
                className="custom_switch"
            />
            <div className="switch_value">
                {checked ? "On" : "Off"}
            </div>
        </div>
    );
}