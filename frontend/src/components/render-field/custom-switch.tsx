import { InputSwitch } from "primereact/inputswitch";
import "@/styles/render-field/custom-switch.css";
import { useTranslation } from "next-i18next";

interface SwitchElementProps {
  checked: boolean;
  onChange: (e: any) => void;
}

export default function SwitchElement({ checked, onChange }: SwitchElementProps) {
    const handleSwitchChange = (e: any) => {
        onChange(e);
    };
    const { t } = useTranslation(["asset"]);
    return (
        <div className="custom_switch_wrapper">
            <InputSwitch 
                checked={checked} 
                onChange={handleSwitchChange} 
                className="custom_switch"
            />
            <div className="switch_value">
                {checked ? t("asset:on") : t("asset:off")}
            </div>
        </div>
    );
}