import { InputSwitch } from 'primereact/inputswitch';
import { Tooltip } from 'primereact/tooltip';
import React from 'react';
import { FiMaximize } from 'react-icons/fi';

interface InputSwitchCommonProps {
  isYearly: boolean;
  onPlanTypeChange: (isYearly: boolean) => void;
  router: any;
}

const InputSwitchCommon: React.FC<InputSwitchCommonProps> = ({
  isYearly,
  onPlanTypeChange,
  router
}) => {

  const handleChange = (e: { value: boolean }) => {
    onPlanTypeChange(e.value);
  };

  return (
    <>
      <div>
        <h3 className="price-heading">
          A new base for building secure &amp; interoperable Industry 4.0 solutions that really scale.
        </h3>
        {router.pathname !== "/manage-plans" && router.pathname !== "/update-plan" && (
          <>
            <Tooltip target=".maximize-icon" />
            <button onClick={() => router.push("/manage-plans")} className="max-btn">
              <FiMaximize data-pr-tooltip="Maximize" data-pr-position="bottom" className="maximize-icon" />
            </button>
          </>
        )}
      </div>

      <div>
        <div className="time_switch_wrapper">
          <label htmlFor="switch">Monthly</label>
          <InputSwitch
            inputId="switch"
            checked={isYearly}
            onChange={handleChange}
            className="time_switch"
          />
          <label htmlFor="switch">Annually</label>
          <div className="free_badge">2 months free</div>
        </div>
      </div>
    </>
  );
};

export default InputSwitchCommon;