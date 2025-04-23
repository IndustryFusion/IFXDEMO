import React from "react";
import { InputSwitch } from "primereact/inputswitch";
import "../../styles/asset-overview/toggle-switch.css";

interface FocusToggleProps {
  checked: boolean;
  onChange: (e: any) => void;
  label?: string;
}

const FocusToggle: React.FC<FocusToggleProps> = ({
  checked,
  onChange,
  label
}) => {

  return (
    <div className="focus-toggle-container">
      <InputSwitch
        checked={checked}
        onChange={onChange}
        className="global-input-switch"
        inputId="toggle-switch"
      />
      <label htmlFor="toggle-switch" className="focus-toggle-label">{label}</label>
    </div>
  );
};

export default FocusToggle;