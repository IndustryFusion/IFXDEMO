import Image from "next/image";
import { Button } from "primereact/button";

interface ComponentDiagramProps {
    currentStep: number;
    setCurrentStep: (step: number) => void;
    selectedOption: number | null;
    hardwareQuantity: number;
}

export default function ComponentDiagram ({currentStep, setCurrentStep, selectedOption, hardwareQuantity}: ComponentDiagramProps){

    const hasAddOn = currentStep === 3 && selectedOption !== null;
    const hasHardware = currentStep === 3 && hardwareQuantity > 0;

    return (
        <div className="component_diagram_wrapper">
            <Button onClick={()=>setCurrentStep(1)} className={`component_image_1 ${(currentStep === 1 || (hasAddOn)) ? "active": ""} `} tabIndex={0}>
                <Image src="/buy-component/private_data_room.svg" width={44} height={44} alt="private data room icon" className="touch_icon_style" />
                <div>Private Data Room</div>
            </Button>
            <Image src="/buy-component/connector_line_small.svg" width={5} height={14} alt="" />
            <Button onClick={()=>setCurrentStep(0)} tabIndex={0} className={`component_image_2 ${(currentStep === 0 || currentStep === 3) ? "active": ""} `}>
                <div className="component_image_2_bg_clip"></div>
                <Image src="/buy-component/factory_server.png" width={165} height={80} alt="Factory Server"/>
            </Button>
            <Image src="/buy-component/connector_line_large.svg" className="connector_line_large" width={4} height={33} alt="" />
            <div className="component_image_3">
                <Image src="/buy-component/factory_machine.png" className="factory_machine" width={300} height={200} alt="factory machine"></Image>
            </div>
             <Button onClick={()=>setCurrentStep(2)} tabIndex={0} className={`component_image_4 ${(currentStep === 2 || hasHardware) ? "active": ""}`}>
                <Image src="/buy-component/curved_lines.svg" className="curved_lines" width={82} height={92} alt="" />
                <Image src="/buy-component/pdt_machine.png" className="pdt_machine" width={115} height={110} alt="PDT machine"></Image>
            </Button>
            <div className="powered_by_text">powered by</div>
            <Image src="/buy-component/intel_logo.svg" width={30} height={30} alt="Intel logo" />
        </div>
    )
}