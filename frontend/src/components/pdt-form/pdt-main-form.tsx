
import React, { useState } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from './dark-stepper';         
import '@/styles/dark-stepper.css';                             
import type { SectionProps } from './types';
import { MachineModelSection } from './machine-model';
import { ConnectivitySection } from './connectivity-section';
import { OperationalSection } from './operational-section';
import { RealTimeSection } from './realtime-section';
import { RelationshipsSection } from './relationship-section';
import { ReviewSection } from './review-section';
import "@/styles/pdt-form/pdt-main-form.css"
import { Button } from 'primereact/button';
export const MainForm: React.FC<SectionProps> = ({
  toast,
  templates,
  modelObjects,
  onNodeSelect,
  onDraftSelect,
  source,
  ...restProps
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = [
    { label: 'Machine Model' },
    { label: 'Connectivity' },
    { label: 'Operational Parameters' },
    { label: 'Real-Time Parameters' },
    { label: 'Relationships' },
    { label: 'Review' },
  ];

  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));

  const renderSection = () => {
    switch (activeIndex) {
      case 0:
        return <MachineModelSection {...restProps} toast={toast} />;
      case 1:
        return <ConnectivitySection {...restProps} toast={toast} />;
      case 2:
        return <OperationalSection {...restProps} toast={toast} />;
      case 3:
        return <RealTimeSection {...restProps} toast={toast} />;
      case 4:
        return <RelationshipsSection {...restProps} toast={toast} />;
      case 5:
        return <ReviewSection {...restProps} toast={toast} />;
      default:
        return null;
    }
  };

  return (
    <>
      <Toast ref={toast} />

      <DarkStepper
        items={steps}
        activeIndex={activeIndex}
        onSelect={setActiveIndex}
      />

      <div className="custom-cards-container product-type-dropdown">
        <TemplateDropdown
          templates={templates}
          modelObjects={modelObjects}
          onNodeSelect={onNodeSelect}
          templateName=""
          disableTemplateSelection={false}
          onDraftSelect={onDraftSelect}
          source={source}
        />
      </div>

      {renderSection()}

    

        <div className="form-btn-container mb-6 flex justify-content-end align-items-center sticky_button_wrapper button-position" style={{ borderTop: '1px solid #f3f3f5' }}>
            <Button className="global-button is-grey" type="button" 
            >
            <img src="/button_icons/paint_brush.svg" width={18} height={18} alt="Preview icon" />
                <div>Save and Close</div>
                </Button>
                <Button type="button" disabled={activeIndex === 0} onClick={goPrev}  className="global-button is-grey">
                <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>Next</div>
                </Button>
            <Button
                type="submit"
                className="global-button "
                onClick={goNext}
            ><img src="/button_icons/arrow-right-03.svg" width={18} height={18} alt="Preview icon" /><div>Next</div></Button>
        </div>
    </>
  );
};
