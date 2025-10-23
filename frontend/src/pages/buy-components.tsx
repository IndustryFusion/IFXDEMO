import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import "../styles/buy-components.css";
import ComponentDiagram from "@/components/buy-components/component-diagram";
import { useEffect, useState } from "react";
import ComponentForm from "@/components/buy-components/component-form";
import ComponentSteps from "@/components/buy-components/component-steps";
import PurchaseSummaryDialog from "@/components/buy-components/purchase-summary-dialog";

const BuyComponents = () => {

    const steps = ["Factory Server", "Data Room Options", "Machine Hardware", "Order Summary"];
    const dataRoomBase = {
        cost: 249.90,
        storage: 50,
        options: [{
            name: "Factory Server Cloud Backup",
            icon: "/buy-component/cloud_upload_icon.svg"
        },
        {
            name: "Data Sharing",
            icon: "/buy-component/data_sharing_icon.svg"
        }]
    }
    const dataRoomOptions = [
        {
            name: "Private Data Room - S",
            storage: 80,
            cost: 149.90,
            type: "addon"
        },
        {
            name: "Private Data Room - M",
            storage: 160,
            cost: 299.90,
            type: "addon"
        },
        {
            name: "Private Data Room - L",
            storage: 320,
            cost: 449.90,
            type: "addon"
        },
        {
            name: "Private Data Room - XL",
            storage: 640,
            cost: 599.90,
            type: "addon"
        }
    ];

    const baseHardwareCost = 149.90;

    const [currentStep, setCurrentStep] = useState<number>(0);
    const [visible, setVisible] = useState<boolean>(false);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [hardwareQuantity, setHardwareQuantity] = useState<number>(1);
    const [dataLoaded, setDataLoaded] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);

    const handlePersistence = () => {
        try {
            const purchaseData = { selectedOption, hardwareQuantity, currentStep };
            localStorage.setItem("purchaseData", JSON.stringify(purchaseData));
        } catch (err) {
            console.error("Unable to save purchase data", err);
        }
    };

    const handlePurchase = () => {
        setLoading(true);
        setTimeout(() => {
            try {
                setVisible(true);
                handlePersistence();
            }
            catch (err) {
                console.error("Unable to save purchase data", err);
            }
            finally {
                setLoading(false)
            }
        }, 1000);

    }

    useEffect(() => {
        if (!dataLoaded) {
            const storedData = localStorage.getItem("purchaseData");
            if (storedData) {
                try {
                    const parsed = JSON.parse(storedData);
                    if (parsed.selectedOption !== undefined) setSelectedOption(parsed.selectedOption);
                    if (parsed.currentStep !== undefined) setCurrentStep(parsed.currentStep);
                    if (parsed.hardwareQuantity !== undefined) setHardwareQuantity(parsed.hardwareQuantity);
                } catch (err) {
                    console.error("Error parsing purchaseData:", err);
                }
            }
            setDataLoaded(true)
        }
    }, [dataLoaded]);


    useEffect(() => {
        if (dataLoaded) {
            console.log("persistence")
            handlePersistence();
        }
    }, [currentStep, selectedOption, hardwareQuantity])

    return (
        <div className="buy_components_content">
            <div className="flex flex-column align-items-center text-center gap-3">
                <h2 className="buy_components_heading">Pricing</h2>
                <p>Equip your machines with IndustryFusion-X to unlock scalable digital business models. </p>
                <p className="text_color_if_blue">Get started from 249,90 € /mo</p>
            </div>
            <div className="buy_components_content_grid">
                <div className="buy_component_image_wrapper">
                    <div className="buy_component_image_sticky">
                        <ComponentDiagram selectedOption={selectedOption} currentStep={currentStep} setCurrentStep={setCurrentStep} hardwareQuantity={hardwareQuantity} />
                    </div>
                </div>
                <div className="buy_component_form_wrapper">
                    <ComponentSteps steps={steps} currentStep={currentStep} setCurrentStep={setCurrentStep} />
                    <ComponentForm selectedOption={selectedOption} setSelectedOption={setSelectedOption} dataRoomBase={dataRoomBase} dataRoomOptions={dataRoomOptions} steps={steps} currentStep={currentStep} setCurrentStep={setCurrentStep} hardwareQuantity={hardwareQuantity} setHardwareQuantity={setHardwareQuantity} baseHardwareCost={baseHardwareCost} onSubmit={handlePurchase} loading={loading} />
                </div>
            </div>
            <PurchaseSummaryDialog visible={visible} setVisible={setVisible} selectedOption={selectedOption} hardwareQuantity={hardwareQuantity} dataRoomOptions={dataRoomOptions} baseHardwareCost={baseHardwareCost} dataRoomBase={dataRoomBase} />
        </div>
    );
};


export async function getStaticProps({ locale }: { locale: string }) {
    return {
        props: {
            ...(await serverSideTranslations(locale, [
                "header",
                "overview",
                "placeholder",
                "navigation",
                "asset"
            ])),
        },
    };
}
export default BuyComponents;
