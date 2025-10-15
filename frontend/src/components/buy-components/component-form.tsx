import Image from "next/image";
import Link from "next/link";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { RadioButton } from "primereact/radiobutton";
import QuantitySelector from "./quantity-selector";
import { useState } from "react";

interface ComponentFormProps {
    steps: string[];
    currentStep: number;
    setCurrentStep: (step: number) => void;
    dataRoomOptions: {
        name: string,
        cost: number,
        storage: number,
        type: string
    }[];
    dataRoomBase: {
        cost: number;
        storage: number;
        options: {
            name: string,
            icon: string,
        }[];
    };
    selectedOption: number | null;
    setSelectedOption: (value: number | null) => void;
    hardwareQuantity: number;
    setHardwareQuantity: (value: number) => void;
    baseHardwareCost: number;
    onSubmit: () => void;
    loading: boolean;
}

export default function ComponentForm({ currentStep, setCurrentStep, steps, dataRoomOptions, dataRoomBase, selectedOption, setSelectedOption, setHardwareQuantity, hardwareQuantity, baseHardwareCost, onSubmit, loading }: ComponentFormProps) {

    const [checkboxSelection, setCheckboxSelection] = useState<boolean>(false)

    const numberToEuro = (amount: number) => {
        if (!amount) {
            return "";
        }
        return amount.toLocaleString("de-DE", {
            style: "currency",
            currency: "EUR",
            minimumFractionDigits: 2,
        });
    }

    const getButtonTotal = () => {
        switch (currentStep) {
            case 0: {
                return numberToEuro((dataRoomBase.cost));
            }
            case 1: {
                return numberToEuro((dataRoomBase.cost) + (selectedOption !== null ? dataRoomOptions[selectedOption].cost : 0))
            }
            case 2: {
                return numberToEuro((dataRoomBase.cost) + (selectedOption !== null ? dataRoomOptions[selectedOption].cost : 0) + (hardwareQuantity * baseHardwareCost))
            }
            case 3: {
                return numberToEuro((dataRoomBase.cost) + (selectedOption !== null ? dataRoomOptions[selectedOption].cost : 0) + (hardwareQuantity * baseHardwareCost))
            }
            default: {
                return numberToEuro(0)
            }
        }
    }

    return (
        <div className="component_form_wrapper">
            <div className="component_form_content">
                {/* Screen 1 */}
                {currentStep === 0 && (
                    <div className="component_form_screen">
                        <Image src="/buy-component/factory_server.png" width={159} height={78} alt="Factory Server" />
                        <h3 className="buy_components_heading">{steps[0]}</h3>
                        <p>The essential component for connecting your machines to the IndustryFusion-X ecosystem. It enables seamless data exchange, digital services, and real-time monitoring, making your machines smarter and future-ready.</p>
                        <div className="p-2"></div>
                        <div className="component_form_label">Data Room Basic. <span className="component_form_label_helper">Always included with your Factory Server*</span></div>
                        <div className="component_form_field_card">
                            {dataRoomBase?.options?.map((option, index) => (
                                <div className="component_form_field_cell" key={option.name + index}>
                                    <Image src={option.icon} width={29} height={29} alt=""></Image>
                                    <div>{option.name}: <strong>{dataRoomBase.storage} GB</strong></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Screen 2 */}
                {currentStep === 1 && (
                    <div className="component_form_screen">
                        <div style={{ border: "8px solid white", backgroundColor: "white", borderRadius: "16px", width: '60px', height: "60px", marginBottom: '12px' }}>
                            <Image src="/buy-component/private_data_room.svg" width={44} height={44} alt="private data room icon" className="touch_icon_style" />
                        </div>
                        <h3 className="buy_components_heading">{steps[1]}</h3>
                        <p>The core component for running IndustryFusion-X on your machines. Includes essential services for robust operation and data management.</p>
                        <div className="p-2"></div>
                        <Image src="/buy-component/eu_cloud.svg" width={104} height={40} alt="EU Cloud icon" />
                        <div className="p-2"></div>
                        <div className="component_form_label">Basic Data Room</div>
                        <div className="p-1"></div>
                        <label htmlFor="data_room_base" className="component_form_selection_label">
                            <div className="flex gap-2 align-items-center">
                                <RadioButton inputId="data_room_base" name="base" checked= {selectedOption === null} className="component_form_radio" onChange={() => setSelectedOption(null)}/>
                                <div className="mt-1">Data Room Basic : <strong>{dataRoomBase.storage} GB</strong></div>
                            </div>
                            <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-400)" }}>Included with your Factory Server*</div>
                        </label>
                        <div className="p-3"></div>
                        <div className="component_form_label">Upgrade Options</div>
                        <div className="p-1"></div>
                        <div className="flex flex-column gap-2 align-items-stretch">
                            {dataRoomOptions.map((option, index) => (
                                <label key={`data_room_option_${index}`} htmlFor={`data_room_option_${index}`} className="component_form_selection_label">
                                    <div className="flex gap-2 align-items-center">
                                        <RadioButton inputId={`data_room_option_${index}`} className="component_form_radio" name="option" checked={selectedOption === index} onChange={() => setSelectedOption(index)} />
                                        <div className="mt-1">{option.name} : <strong>{option.storage} GB</strong></div>
                                    </div>
                                    <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-600)" }}>{numberToEuro(option.cost)}</div>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                {/* Screen 3 */}
                {currentStep === 2 && (
                    <div className="component_form_screen">
                        <Image src="/buy-component/machine_hardware.png" width={92} height={78} alt="private data room icon" />
                        <h3 className="buy_components_heading">{steps[2]}</h3>
                        <p>The core component for running IndustryFusion-X on your machines. Includes essential services for robust operation and data management.</p>
                        <div className="p-2"></div>
                        <div className="flex gap-2 align-items-center">
                            <Image src="/buy-component/qr_icon.svg" width={24} height={24} alt="QR Code Icon" />
                            <div className="mt-1">Activate new machines via QR code scan</div>
                        </div>
                        <div className="p-3"></div>
                        <div className="component_form_field_card flex flex-row align-items-center justify-content-between">
                            <div className="flex align-items-center">
                                <QuantitySelector value={hardwareQuantity} setValue={setHardwareQuantity} />
                                <div className="component_form_label ml-3">Fusion Gateway. <span className="component_form_label_helper">{hardwareQuantity} Gateway per machine</span></div>
                            </div>
                            <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-600)" }}>{"+"}{" "}{numberToEuro(baseHardwareCost * hardwareQuantity)}</div>
                        </div>
                    </div>
                )}

                {/* Screen 4 */}
                {currentStep === 3 && (
                    <div className="component_form_screen">
                        <h3 className="buy_components_heading">{steps[3]}</h3>
                        <div className="p-1"></div>
                        <div className="flex flex-column gap-5">
                            {/* data room basic */}
                            <div>
                                <div className="component_form_label">Factory Server. <span className="component_form_label_helper">With Data Room Basic*</span></div>
                                <div className="component_form_field_card flex flex-row align-items-center justify-content-between mt-3">
                                    <div className="flex align-items-center gap-3">
                                        <div style={{ minWidth: '154px', height: "75px" }} className="flex justify-content-center align-items-center">
                                            <Image src="/buy-component/factory_server.png" width={154} height={75} alt="Factory Server" />
                                        </div>
                                        <div className="component_form_field_cell" >
                                            <div>Data Room Basic : <strong>{dataRoomBase.storage} GB</strong></div>
                                        </div>
                                    </div>
                                    <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-600)" }}>{numberToEuro(dataRoomBase.cost)}/mo</div>
                                </div>
                            </div>
                            {/* data room option */}
                            {selectedOption !== null && (
                                <div>
                                    <div className="component_form_label">Private Data Room. <span className="component_form_label_helper">Add On</span></div>
                                    <div className="component_form_field_card flex flex-row align-items-center justify-content-between mt-3">
                                        <div className="flex align-items-center gap-3">
                                            <div style={{ minWidth: '154px', height: "75px" }} className="flex justify-content-center align-items-center">
                                                <Image src="/buy-component/private_data_room.svg" width={64} height={64} alt="private data room icon" className="touch_icon_style is-large" />
                                            </div>
                                            <div className="component_form_field_cell" >
                                                <div>{dataRoomOptions[selectedOption].name}{" : "}<strong>{dataRoomOptions[selectedOption].storage} GB</strong></div>
                                            </div>
                                        </div>
                                        <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-600)" }}>{numberToEuro(dataRoomOptions[selectedOption].cost)}/mo</div>
                                    </div>
                                </div>
                            )}
                            {/* Fusion gateways */}
                            <div>
                                <div className="component_form_label">Fusion Gateways.</div>
                                <div className="component_form_field_card flex flex-row align-items-center justify-content-between mt-3">
                                    <div className="flex align-items-center gap-3">
                                        <div style={{ minWidth: '154px', height: "75px" }} className="flex justify-content-center align-items-center">
                                            <Image src="/buy-component/machine_hardware.png" width={154} height={75} alt="private data room icon" />
                                        </div>
                                        <div className="component_form_field_cell" >
                                            <div><strong>{hardwareQuantity} x </strong>Fusion Gateways</div>
                                        </div>
                                    </div>
                                    <div className="mt-1" style={{ fontSize: "16px", color: "var(--common-text-grey-600)" }}>{numberToEuro(baseHardwareCost * hardwareQuantity)}/mo</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
            <div className="component_form_footer">
                {currentStep === 3 && (
                    <div className="component_order_details_wrapper">
                        <h3 className="order_summary_title">Order Details</h3>
                        <div className="p-2"></div>
                        <div className="component_order_details_table">
                            <div className="component_order_details_cell">
                                <div>One time purchase</div>
                                <div>+{numberToEuro(dataRoomBase.cost)}</div>
                            </div>
                            <div className="component_order_details_cell">
                                <div>Recurring charge</div>
                                <div>+{numberToEuro((selectedOption !== null ? dataRoomOptions[selectedOption].cost : 0) + (hardwareQuantity * baseHardwareCost))} /mo</div>
                            </div>
                            <div className="component_order_seperator"></div>
                            <div className="flex align-items-center gap-2 justify-content-between">
                                <div className="order_summary_title">Amount Payable now</div>
                                <div className="order_summary_total">{numberToEuro((dataRoomBase.cost) + (selectedOption !== null ? dataRoomOptions[selectedOption].cost : 0) + (hardwareQuantity * baseHardwareCost))}</div>
                            </div>
                            <div className="component_order_seperator"></div>

                            <div className="order_information_banner">
                                <div>Order today, delivers to you</div>

                                <div className="flex gap-3 align-items-center">
                                    <Image src="/buy-component/delivery_truck.svg" width={40} height={40} alt="private data room icon" />
                                    <div>
                                        <div><strong>10 business days</strong> (First-time purchase)</div>
                                        <div><strong>5 business days</strong> (Additional Fusion Gateways)</div>
                                    </div>
                                </div>
                                <label className="order_information_checkbox">
                                    <Checkbox checked={checkboxSelection} className="global-input-checkbox" onChange={(e) => setCheckboxSelection(e.target.checked || false)} />
                                    <div className="mt-1">I accept the <Link href={""}>Terms & Conditions</Link> and the <Link href={""}>Data Privacy Agreement.</Link></div>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
                <Button className={`global-button ${loading ? "is-loading" : ""}`} onClick={() => currentStep < 3 ? setCurrentStep(currentStep + 1) : onSubmit()} disabled={currentStep === 3 && !checkboxSelection}>
                    Proceed to next step · {getButtonTotal()} /mo
                </Button>
                <div className="component_form_footer_text">Question about implementing IndustryFusion-X?
                    <Link href="">
                        <span>Talk to our Sales</span>
                        <Image src="/buy-component/email_icon.svg" width={16} height={16} alt="Email Icon" />
                    </Link>
                </div>
            </div>
        </div>
    )
}