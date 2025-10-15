import { Button } from "primereact/button";

interface ComponentStepsProps {
    steps: string[];
    currentStep: number;
    setCurrentStep: (step: number) => void;
}
export default function ComponentSteps({ steps, currentStep, setCurrentStep }: ComponentStepsProps) {
    return (
        <div className="component_steps_wrapper">
            {steps?.map((step, index) => (
                <div key={step + index}>
                    <Button className={`component_step_button ${currentStep === index ? "active" : ""}`} onClick={() => setCurrentStep(index)}>
                        <div className="component_step_button_index">
                            {index + 1}
                        </div>
                        <div className="component_step_button_content">
                            <div>Step{" "}{index + 1}</div>
                            <div>{step}</div>
                        </div>
                    </Button>
                    {index !== 3 && (
                        <div className={`component_step_leading_line ${currentStep >= index ? 'active' : ''}`}></div>
                    )}
                </div>

            ))}
        </div>
    )
}