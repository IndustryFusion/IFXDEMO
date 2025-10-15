import Image from "next/image";
import Link from "next/link";
import { Dialog } from "primereact/dialog";

interface PurchaseSummaryDialogProps {
    visible: boolean;
    setVisible: (value: boolean) => void;
    selectedOption: number | null;
    hardwareQuantity: number;
    baseHardwareCost: number;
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
}

export default function PurchaseSummaryDialog({ visible, setVisible, selectedOption, hardwareQuantity, baseHardwareCost, dataRoomOptions, dataRoomBase }: PurchaseSummaryDialogProps) {
    return (
        <Dialog visible={visible} draggable={false} onHide={() => setVisible(false)} className="payment_dialog">
            <div className="text-center payment_success_group">
                <h3>Purchase Request Submitted!</h3>
                <h4>Thank you for your requesting purchase.</h4>
                <p>Our team has received your purchase request and will reach out shortly to help you activate your selected components.</p>
                <div className="flex flex-column w-full gap-3 text-left mt-5">
                    <div style={{ fontWeight: '500', color: 'var(--black)', fontSize: '16px' }}>Purchase Summary</div>
                    <ul className="plan_changes_list">
                            <li>
                                <Image src="/buy-component/server_icon_mini.svg" className="plan_summary_icon" width={26} height={26} alt="plan summary" />
                                <strong>Factory Server with Data Room Basic: {dataRoomBase.storage} GB </strong>Monthly
                            </li>
                            {selectedOption !== null && (
<li>
                                <Image src="/buy-component/cloud_icon_mini.svg" className="plan_summary_icon" width={26} height={26} alt="plan summary" />
                                <strong>{dataRoomOptions[selectedOption].name} </strong>Upgrade to {dataRoomOptions[selectedOption].storage} GB: Monthly
                            </li>
                            )}
                            
                            <li>
                                <Image src="/buy-component/gateway_mini.svg" className="plan_summary_icon" width={26} height={26} alt="plan summary" />
                                <strong>{hardwareQuantity} x Fusion Gateways </strong>One-time Purchase
                            </li>
                    </ul>
                    <div className="mt-3">If you’d like immediate assistance, please contact us below.</div>
                    <Link href={"mailto:sales@industryfusion-x.com"} className="purchase_summary_contact">
                    <Image src="/buy-component/email_icon.svg" width={16} height={16} alt="Email Icon" />
                        <div>sales@industryfusion-x.com</div>
                    </Link>
                    <Link href={"tel:+44 8231874023"} className="purchase_summary_contact">
                    <Image src="/buy-component/phone_icon_blue.svg" width={16} height={16} alt="Email Icon" />
                        <div>+44 8231874023</div>
                    </Link>
                </div>
                <div className="payment_dialog_button_group">
                    <>
                        <button className="global-button is-grey" >
                            <Image width={18} height={18} alt="home" src="/button_icons/manage_plan.svg" style={{ marginTop: '-2px' }} />
                            <div>Manage Plan</div>
                        </button>
                        <button className="global-button" onClick={()=> setVisible(false)}>
                            <Image width={18} height={18} alt="home" src="/home_icon_white.svg" style={{ marginTop: '-2px' }} />
                            <div>Back to Home</div>
                        </button>
                    </>
                </div>
            </div>
        </Dialog>
    )

}