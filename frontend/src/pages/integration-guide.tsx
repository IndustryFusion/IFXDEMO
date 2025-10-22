import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import "../styles/integration-guide.css"
import { Button } from "primereact/button";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Message } from "primereact/message";
import Link from "next/link";

const IntegrationGuide = () => {

    const containerRef = useRef<HTMLDivElement>(null);
    const scrollContainer = useRef<HTMLDivElement>(null);
    const [scrollPosition, setScrollPosition] = useState<number>(0);

    const [tabs, setTabs] = useState([{
        name: "Digital Twin Creation",
        icon: "/integration-guide/trigger_icon_1.svg",
        active: true,
    },
    {
        name: "Hardware Integration",
        icon: "/integration-guide/trigger_icon_2.svg",
        active: false,
    },
    {
        name: "Starting Operations",
        icon: "/integration-guide/trigger_icon_3.svg",
        active: false,
    },
    {
        name: "Applications",
        icon: "/integration-guide/trigger_icon_4.svg",
        active: false,
    }]);

    const apps = [{
        name: "Fleet Manager",
        icon: "/integration-guide/apps/factorym_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    },
    {
        name: "Factory Manager",
        icon: "/integration-guide/apps/fleetm_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    },
    {
        name: "Contract Manager",
        icon: "/integration-guide/apps/contractm_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    },
    {
        name: "PDT Manager",
        icon: "/integration-guide/apps/pdtm_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    },
    {
        name: "Xana AI",
        icon: "/integration-guide/apps/xana_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    },
    {
        name: "FusionPass",
        icon: "/integration-guide/apps/fp_logo.svg",
        description: "Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity."
    }]

    const handleTabChange = (clickedTab: { name: string }) => {
        setTabs(prev =>
            prev.map(tab =>
                tab.name === clickedTab.name
                    ? { ...tab, active: true, visited: true }
                    : { ...tab, active: false }
            )
        );
        setTimeout(() => {
            if (containerRef.current && scrollContainer.current) {
                const containerTop = containerRef.current.offsetTop;
                scrollContainer.current.scrollTo({
                    top: containerTop,
                    behavior: "smooth"
                });
            }
        }, 50);
    };

    useEffect(() => {
        const containerEl = containerRef.current;
        const scrollEl = scrollContainer.current;
        if (!containerEl || !scrollEl) return;

        const updateProgress = () => {
            const scrollHeight = scrollEl.scrollHeight;
            const clientHeight = scrollEl.clientHeight;
            const maxScroll = scrollHeight - clientHeight;
            const scrollTop = scrollEl.scrollTop;
            let progress = maxScroll > 0 ? scrollTop / maxScroll : 0;
            progress = Math.max(0, Math.min(1, progress));
            setScrollPosition(progress);
        };

        scrollEl.addEventListener("scroll", updateProgress, { passive: true });
        updateProgress();

        return () => scrollEl.removeEventListener("scroll", updateProgress);
    }, [tabs]);


    return (
        <div className="integration_guide_content" ref={scrollContainer}>
            {/* Hero content */}
            <div className="integration_guide_container">
                <div className="integration_guide_hero_content">
                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "525px" }}>
                        <div className="integration_guide_section_badge mb-3">
                            Integration Guide
                        </div>
                        <h2 className="integration_guide_h2">Get Started with <span className="integration_guide_blue_hightlight">IndustryFusion-X</span></h2>
                        <p>This guide walks you through a low-friction IndustryFusion-X rollout: align machine semantics, connect devices in real time, and unlock scalable apps and revenue models – making your machines ready for the digital economy.</p>

                        <div>
                            <Button icon={() => (<Image src="/integration-guide/take_tour_white.svg" width={16} height={16} alt="Take a Tour" />)} className="global-button is-blue">Take a Tour</Button>
                        </div>
                    </div>
                    <Image src="/integration-guide/hero_image.png" className="w-full" width={525} height={390} alt="" style={{ width: "100%", height: 'fit-content', maxWidth: "525px", aspectRatio: "525/390", objectFit: "contain" }} unoptimized={true} />
                </div>
            </div>
            {/* Tabs */}
            <div className="integration_guide_container" ref={containerRef}>
                <div className="integration_guide_tab">
                    <div className="integration_guide_tab_header">
                        {tabs.length > 0 && tabs.map((tab, index) => (
                            <Button key={`${tab.name.replace(/\s+/g, "_").trim().toLowerCase()}_${index}`} className={`integration_guide_tab_trigger ${tab.active ? 'active' : ''} ${(tabs.findIndex(tab => tab.active) > index) ? 'visited' : ''}`} onClick={() => handleTabChange(tab)}><div className="flex align-items-center" style={{ gap: "10px", position: "relative", zIndex: "2" }}>
                                <Image src={tab.icon} width={36} height={36} alt="" />
                                <div>{tab.name}</div>
                            </div>
                                {tab.active && (
                                    <div className="integration_guide_tab_progress" style={{ width: `${scrollPosition * 100}%` }}></div>
                                )}
                            </Button>
                        ))}
                    </div>
                    <div className="integration_guide_tab_content pt-5">
                        {/* Screen 1 */}
                        {tabs.findIndex(tab => tab.active) === 0 && (
                            <div>
                                <div className="integration_guide_section_padding">
                                    <div className="integration_guide_hero_content gap-3">
                                        <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                            <div className="integration_guide_section_badge mb-2">
                                                Optional
                                            </div>
                                            <h3 className="integration_guide_h2">Import Product Models from FusionPass</h3>
                                            <p>If you already manage your product models in FusionPass, you can import them directly into IF-X. This saves time and ensures consistency across platforms. Once imported, you can further edit and enrich the models and instantly generate Process Data Twins (PDTs) from the same FusionPass data.</p>
                                        </div>
                                        <Image src="/integration-guide/dtc_optional.png" width={474} height={401} alt="" style={{ width: "100%", height: 'fit-content', maxWidth: "474px", aspectRatio: "474/401", objectFit: "contain" }} unoptimized={true} />
                                    </div>
                                </div>
                                <div className="integration_guide_section_padding pb-0">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Step 1
                                        </div>
                                        <h3 className="integration_guide_h2">Create Digital Twin of Model</h3>
                                        <p>Create Digital Twins from your imported models or start fresh. Select a product type, then fill in twin-related details such as live data, connectivity, and potential peer relationships for the IFF semantic model.</p>
                                        <Message className="global-message" content={() => (
                                            <div className="flex align-items-center gap-2">
                                                <Image src="/button_icons/information-circle-blue.svg" width={16} height={16} alt="" className="-mt-1" />
                                                <div>Info to the user can be written here. Links inserted <Link href="" >download now</Link> link.</div>
                                            </div>
                                        )} />
                                    </div>
                                    <div className="p-2"></div>
                                    <Image src="/integration-guide/dtc_main.png" width={1050} height={463} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "1050/463", objectFit: "contain" }} unoptimized={true} />
                                </div>
                                <div className="integration_guide_section_padding pt-0">
                                    {/* 1 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/dtc_step_11.png" width={426} height={234} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/280", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Define Product Model</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                    {/* 2 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/dtc_step_12.png" width={426} height={234} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/280", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Set connectivity parameters</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                    {/* 3 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/dtc_step_13.png" width={426} height={234} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/280", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Describe semantic machine data</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                    {/* 4 */}
                                    <div className="dtc_step_content">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/dtc_step_14.png" width={426} height={234} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/280", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Define Relationships</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="integration_guide_section_padding">
                                    <div className="integration_guide_hero_content gap-3">
                                        <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "530px" }}>
                                            <div className="integration_guide_section_badge mb-2">
                                                Step 2
                                            </div>
                                            <h3 className="integration_guide_h2">Generate Digital Twins of specific Machine Instance (PDT)</h3>
                                            <p>With your model in place, you can now create Digital Twins for individual machines. Each instance inherits the model definition but is uniquely identified by its own serial number.</p>
                                            <div className="ig_encrypt_card">
                                                <Image src="/integration-guide/encrypt_icon.svg" width={16} height={16} alt="" className="" />
                                                <div>This step gives every physical machine its own digital identity, making it ready to connect and operate within the IF-X ecosystem.</div>
                                            </div>
                                        </div>
                                        <Image src="/integration-guide/dtc_step_2.png" width={427} height={166} alt="" style={{ width: "100%", height: 'auto', maxWidth: "450px", aspectRatio: "427/166", objectFit: "contain" }} unoptimized={true} />
                                    </div>
                                </div>
                            </div>
                        )}
                        {/* Screen 2 */}
                        {tabs.findIndex(tab => tab.active) === 1 && (
                            <div>
                                {/* step 1 */}
                                <div className="integration_guide_section_padding">
                                    <div className="integration_guide_hero_content gap-3">
                                        <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                            <div className="integration_guide_section_badge mb-2">
                                                Step 1
                                            </div>
                                            <h3 className="integration_guide_h2">Get Your IndustryFusion-X Gear</h3>
                                            <p>To connect your machines to the IFX Suite, you’ll need a server and a gateway for each machine. You can purchase affordable, pre-tested hardware from us, ready to run with your Digital Twins and IFX Suite.</p>
                                            <div className="ig_encrypt_card flex flex-column gap-2" style={{ width: "fit-content" }}>
                                                <div style={{ fontSize: "12px" }}>Order today, delivers to you</div>
                                                <div className="flex gap-2 align-items-center">
                                                    <Image src="/buy-component/delivery_truck.svg" width={40} height={40} alt="private data room icon" className="delivery_truck_icon" />
                                                    <div>
                                                        <div><strong>10 business days</strong> (First-time purchase)</div>
                                                        <div><strong>5 business days</strong> (Additional Fusion Gateways)</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <Image src="/integration-guide/hi_main.png" width={474} height={448} alt="" style={{ width: "100%", height: 'fit-content', maxWidth: "474px", aspectRatio: "474/448", objectFit: "contain" }} unoptimized={true} />
                                    </div>
                                </div>
                                {/* step 2 */}
                                <div className="integration_guide_section_padding">
                                    {/* 1 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/hi_11.png" width={474} height={263} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/262", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Order Factory Server & Data Room</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                    {/* 2 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/hi_12.png" width={426} height={416} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/416", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Optional Data Room upgrades</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                    {/* 3 */}
                                    <div className="dtc_step_content mb-6">
                                        <div className="dtc_step_image">
                                            <Image src="/integration-guide/hi_13.png" width={426} height={204} alt="" style={{ width: "100%", height: 'fit-content', aspectRatio: "474/204", objectFit: "contain" }} unoptimized={true} />
                                        </div>
                                        <div className="flex flex-column gap-3">
                                            <h3 className="integration_guide_h2">Get your Fusion Gateways</h3>
                                            <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="integration_guide_section_padding pb-0">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Step 2
                                        </div>
                                        <h3 className="integration_guide_h2">Physically set up your Factory Server</h3>
                                        <p>New customers receive a server preconfigured with default IFX applications. Just plug in power and internet to get started, then access the suite through your browser. </p>
                                        <div className="p-2"></div>
                                    </div>
                                    <div className="p-2"></div>
                                    <Image src="/integration-guide/hi_2.png" width={1090} height={510} alt="" style={{ width: "100%", height: 'auto', aspectRatio: "1090/510", objectFit: "contain" }} unoptimized={true} />
                                </div>
                                {/* step 3 */}
                                <div className="integration_guide_section_padding">
                                    <div className="integration_guide_hero_content gap-3">
                                        <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "530px" }}>
                                            <div className="integration_guide_section_badge mb-2">
                                                Step 3
                                            </div>
                                            <h3 className="integration_guide_h2">Integrate Fusion Gateway into your machines</h3>
                                            <p>Gateways arrive preconfigured for your Digital Twins and pre-connected to the server. Once your server is running, simply plug in the gateway’s power and internet, then configure and test the machine through the Factory Manager.</p>
                                        </div>
                                        <Image src="/integration-guide/hi_4.png" width={474} height={256} alt="" style={{ width: "100%", height: 'auto', maxWidth: "474px", aspectRatio: "474/256", objectFit: "contain" }} unoptimized={true} />
                                    </div>
                                </div>
                                {/* step 4 */}
                                <div className="integration_guide_section_padding">
                                    <div className="integration_guide_hero_content gap-3">
                                        <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "530px" }}>
                                            <div className="integration_guide_section_badge mb-2">
                                                Step 4
                                            </div>
                                            <h3 className="integration_guide_h2">Onboard physical machine in IF-X</h3>
                                            <p>Gateways arrive preconfigured for your Digital Twins and pre-connected to the server. Once your server is running, simply plug in the gateway’s power and internet, then configure and test the machine through the Factory Manager.</p>
                                        </div>
                                        <Image src="/integration-guide/hi_3.png" width={474} height={272} alt="" style={{ width: "100%", height: 'auto', maxWidth: "474px", aspectRatio: "474/272", objectFit: "contain" }} unoptimized={true} />
                                    </div>
                                </div>
                            </div>
                        )}
                        {/* Screen 3 */}
                        {tabs.findIndex(tab => tab.active) === 2 && (
                            <div>
                                {/* step 1 */}
                                <div className="integration_guide_section_padding pb-0">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Step 1
                                        </div>
                                        <h3 className="integration_guide_h2">Validate live data streams in{" "}<Image src="/integration-guide/fm_logo.svg" width={200} height={30} alt="Factory Manager" style={{ verticalAlign: "middle" }} /></h3>
                                        <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity</p>
                                        <div className="p-2"></div>
                                    </div>
                                    <Image src="/integration-guide/so_1.png" width={1050} height={463} alt="" style={{ width: "100%", height: 'auto', objectFit: "contain" }} unoptimized={true} />
                                </div>
                                {/* step 2 */}
                                <div className="integration_guide_section_padding">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Step 2
                                        </div>
                                        <h3 className="integration_guide_h2">Invite Customer to IndustryFusion</h3>
                                        <p>Search for your customer - if hes not in the list of companies you can invite him to create his free IndustryFusion account. Company name + primary contact (name & email).</p>
                                        <div className="p-2"></div>
                                    </div>
                                    {/* placeholder image */}
                                    <div style={{ height: "262px", width: "100%", maxWidth: "474px", backgroundColor: "var(--common-text-grey-100)", borderRadius: "16px" }}>
                                    </div>
                                </div>
                                {/* step 3 */}
                                <div className="integration_guide_section_padding">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Step 3
                                        </div>
                                        <h3 className="integration_guide_h2">Assign Machine to Customer (Fleet Manager)</h3>
                                        <p>Assign the specific Digital Twin of your machine to the customer who buys it and immediately deliver future-proof digital functionality. Plug & produce Industrial IoT, EaaS, your personalized AI model, Predictive Services - you name it.</p>
                                        <div className="p-2"></div>
                                    </div>
                                    {/* placeholder image */}
                                    <div style={{ height: "262px", width: "100%", maxWidth: "474px", backgroundColor: "var(--common-text-grey-100)", borderRadius: "16px" }}>
                                    </div>
                                </div>
                                {/* step 4 */}
                                <div className="integration_guide_section_padding pb-0">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            Optional
                                        </div>
                                        <h3 className="integration_guide_h2">Manage Versions of PDTs & push updates to customers</h3>
                                        <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        <div>
                                            <Button className="global-button is-blue">All Apps</Button>
                                        </div>
                                        <div className="p-2"></div>
                                    </div>
                                    <Image src="/integration-guide/so_4.png" width={741} height={463} alt="" style={{ width: "100%", height: 'auto', objectFit: "contain" }} unoptimized={true} />
                                </div>
                            </div>
                        )}
                        {/* Screen 4 */}
                        {tabs.findIndex(tab => tab.active) === 3 && (
                            <div>
                                {/* step 1 */}
                                <div className="integration_guide_section_padding pb-0">
                                    <div className="flex flex-column gap-4" style={{ width: "100%", maxWidth: "552px" }}>
                                        <div className="integration_guide_section_badge mb-2">
                                            System Applications
                                        </div>
                                        <h3 className="integration_guide_h2">The IndustryFusion-X IIoT Suite</h3>
                                        <p>Complete our streamlined KYC process to verify your business identity. We validate your compony information through trusted sources to establish your digital identity.</p>
                                        <div className="p-2"></div>
                                    </div>
                                    <Image src="/integration-guide/app_1.png" width={1050} height={439} alt="" style={{ width: "100%", height: 'auto', objectFit: "contain" }} unoptimized={true} />
                                </div>
                                {/* step 2 */}
                                <div className="integration_guide_section_padding">
                                    <div className="flex flex-column gap-4" style={{ width: "100%" }}>
                                        <h3 className="integration_guide_h2">What applications are a part of the IndustryFusion-X IIoT Suite?</h3>
                                        <div className="p-2"></div>
                                    </div>
                                    {/* placeholder image */}
                                    <div className="integration_guide_app_wrapper">
                                        {apps.length > 0 && apps.map((app, index) => (
                                            <div key={`${app.name.replace(/\s+/g, "_").trim().toLowerCase()}_${index}`} className="integration_guide_app_card">
                                                <Image src={app.icon} width={64} height={64} alt={app.name} className="integration_guide_app_logo" />
                                                <h4 className="integration_guide_h3">{app.name}</h4>
                                                <p>{app.description}</p>
                                            </div>
                                        ))}

                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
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

export default IntegrationGuide;