import { Checkbox } from "primereact/checkbox";
import { Panel } from "primereact/panel";
import { Steps } from "primereact/steps";
import { Timeline } from "primereact/timeline";
import { useEffect, useRef, useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import "../../styles/dashboard-panel.css";
import { ProgressBar } from "primereact/progressbar";

const steps = [
  { id: "step1", label: "Input your company data & complete your profile" },
  { id: "step2", label: "Get your company verified" },
  {
    id: "step3",
    label: "Setup your billing information",
    subtext:
      "Do you want to create Digital Product Passports for your products? Compliant with EU law and international standards.",
    button: true,
  },
  { id: "step4", label: "Invite members to your team" },
  { id: "step5", label: "Assign access rights to your team" },
];

const DashboardPanels = () => {
  const [checkedSteps, setCheckedSteps] = useState({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [checkedlabels, setCheckedLabels] = useState(0);
  const [value, setValue] = useState(0);


  const handleCheckboxChange = (label: string) => {
    setCheckedSteps((prev) => {
      const isChecked = !prev[label];
      if (isChecked) {
        setCheckedLabels((prevCount) => prevCount + 1);
        setValue((prevCount) => prevCount + 100 / steps.length);
      } else {
        setCheckedLabels((prevCount) => prevCount - 1);
        setValue((prevCount) => prevCount - 100 / steps.length);
      }
      return {
        ...prev,
        [label]: !prev[label],
      };
    });
  };

  const togglePanel = (index) => {
    setActiveIndex((prevIndex) => (prevIndex === index ? -1 : index));
  };

  const headerTemplate = (
    options,
    headerText,
    headerImg,
    isFirstPanel = false
  ) => {
    const toggleIcon = options.collapsed ? (
      <FaChevronDown className="arrow-icon" />
    ) : (
      <FaChevronDown
        style={{ transform: "rotate(180deg)" }}
        className="arrow-icon"
      />
    );

    return (
      <div className="p-panel-header ">
        <div className="flex gap-3 align-items-center">
          <div className="panel-header-img">
            <img src={headerImg} alt="header-icon" />
          </div>
          <div>
            <h2 className="p-panel-title panel-header">{headerText}</h2>
            {isFirstPanel && checkedlabels !== 0 && (
              <div className="flex align-items-center gap-3 ifric-progress-container">
                <p className="m-0 ifric-task-text ">
                  {checkedlabels} of {steps?.length} tasks complete{" "}
                </p>
                <ProgressBar
                  value={value}
                  className="ifric-progress-bar"
                ></ProgressBar>
              </div>
            )}
          </div>
        </div>

        <div className="p-panel-icons">
          <button
            className="p-panel-header-icon p-panel-toggler p-link"
            onClick={options.onTogglerClick}
            aria-controls={options.id + "_content"}
            aria-expanded={options.collapsed ? "false" : "true"}
            role="tab"
          >
            {toggleIcon}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="panel-container">
        <Panel
          headerTemplate={(options) =>
            headerTemplate(
              options,
              "Getting started",
              "/dashboard-images/panel-1.png",
              true
            )
          }
          toggleable
          collapsed={activeIndex !== 0}
          onToggle={() => togglePanel(0)}
        >
          <div className="stepper-container">
            {steps.map((step, index) => (
              <div key={index} className="step">
                <input
                  type="checkbox"
                  id={step.id}
                  checked={checkedSteps[step.label] || false}
                  onChange={() => handleCheckboxChange(step.label)}
                  className="stepper-checkbox"
                  aria-labelledby={`${step.id}-label`}
                  aria-checked={checkedSteps[step.label] || false}
                />
                <div>
                  <label
                    htmlFor={step.id}
                    className={`step-label stepper-heading  ${
                      checkedSteps[step.label] ? "label-checked" : ""
                    } `}
                  >
                    {step.label}
                  </label>
                  {step.subtext && (
                    <p className="stepper-subtext">{step.subtext}</p>
                  )}
                  {step.button && (
                    <button className="manage-bill-btn">Manage Billing</button>
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className="step-connector"></div>
                )}
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          headerTemplate={(options) =>
            headerTemplate(
              options,
              "Create your first Product Pass",
              "/dashboard-images/panel-2.png"
            )
          }
          toggleable
          collapsed={activeIndex !== 1}
          onToggle={() => togglePanel(1)}
        >
          <p></p>
        </Panel>
        <Panel
          headerTemplate={(options) =>
            headerTemplate(
              options,
              "Create your first Digital Twin",
              "/dashboard-images/panel-3.png"
            )
          }
          toggleable
          collapsed={activeIndex !== 2}
          onToggle={() => togglePanel(2)}
        >
          <p></p>
        </Panel>
      </section>
    </>
  );
};

export default DashboardPanels;
