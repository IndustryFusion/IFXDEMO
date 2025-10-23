import { InputSwitch } from 'primereact/inputswitch';
import { Tooltip } from 'primereact/tooltip';
import React from 'react';
import { FiMaximize } from 'react-icons/fi';
import { useTranslation } from "next-i18next";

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
 const { t } = useTranslation("settings");
  const handleChange = (e: { value: boolean }) => {
    onPlanTypeChange(e.value);
  };

  return (
    <>
      <div>
        <h3 className="price-heading">
         {t("tagline")}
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
          <label htmlFor="switch">{t("monthly")}</label>
          <InputSwitch
            inputId="switch"
            checked={isYearly}
            onChange={handleChange}
            className="time_switch"
          />
          <label htmlFor="switch">{t("annually")}</label>
          <div className="free_badge">{t("two_months_free")}</div>
        </div>
      </div>
    </>
  );
};

export default InputSwitchCommon;