import React from 'react';
import '@/styles/pdt-form/dark-stepper.css';

export interface DarkStepperItem {
  label: string;
}

interface Props {
  items: DarkStepperItem[];
  activeIndex: number;
  onSelect: (idx: number) => void;
  className?: string;
}

const DarkStepper: React.FC<Props> = ({
  items,
  activeIndex,
  onSelect,
  className = '',
}) => (
  <nav className={`if-stepper ${className}`}>
    {items.map((it, idx) => {
      const isActive = idx === activeIndex;
      const isDone   = idx <  activeIndex;

      return (
        <>
        <button
          key={idx}
          type="button"
          className={`if-step${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
          onClick={() => onSelect(idx)}
        >
          <div className="if-step-num">{idx + 1}</div>
          <div className="if-step-content">
          {isActive && (
              <img
                src="/button_icons/alert-circle.svg"
                alt=""
                className="if-step-alert"
              />
            )}
          <span className="if-step-prefix">Step&nbsp;{idx + 1}</span>
            <span className="if-step-label">{it.label}</span>
          </div>
        </button>
        <div className="stepper_line"></div>
        </>
      );
    })}
  </nav>
);

export default DarkStepper;
