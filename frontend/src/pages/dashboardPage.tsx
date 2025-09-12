import React, { useEffect, useState, useRef } from "react";
import "primeflex/primeflex.css";
import "../styles/dashboardpage.css";
import Image from "next/image";
import Datatable from "./data-table";
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import { getAccessGroup } from "@/utility/indexed-db";
import { showToast } from "@/utility/toast";
import axios from "axios";
import { Toast } from "primereact/toast";
import {  useRouter } from "next/router";

type QuickActionCardProps = {
    title: string;
    description: string;
    icon: string;
    buttonIcon: string;
    buttonIconSec: string;
    primaryAction: string;
    secondaryAction: string;
    onPrimaryClick: () => void;
    onSecondaryClick: () => void;
    backgroundColor?: string;
};

const QuickActionCard = ({
    title,
    description,
    icon,
    buttonIcon,
    buttonIconSec,
    primaryAction,
    secondaryAction,
    onPrimaryClick,
    onSecondaryClick,
    backgroundColor = "#F2F4F7",
}: QuickActionCardProps) => (
    <div className="dashboard-quick-action-card flex gap-3" style={{ backgroundColor }}>
        <img src={icon} alt={`${title} icon`} className="dashboard-icon" />
        <div className="flex flex-column">
            <div className="dashboard-card-title">{title}</div>
            <p className="dashboard-card-description">{description}</p>
            <div className="dashboard-card-actions flex gap-3">
                <button className="global-button" onClick={onPrimaryClick}>
                    <Image src={buttonIcon} alt="" width={16} height={16} />
                    <div>{primaryAction}</div>
                </button>
                <button className="global-button is-white" onClick={onSecondaryClick} disabled>
                    <Image src={buttonIconSec} alt="" width={16} height={16} />
                    <div>{secondaryAction}</div>
                </button>
            </div>
        </div>
    </div>
);

const FeatureBanner = () => (
    <div className="dashboard-feature-banner flex align-items-center justify-content-between mt-4">
        <div className="flex align-items-center gap-4">
            <img src="/tour-page.svg" alt="Fusion Gateway Icon" className="dashboard-banner-img" />
            <div className="flex flex-column justify-content-center">
                <div className="dashboard-banner-title">Fusion Gateways</div>
                <p className="dashboard-banner-desc">
                    The core component for running IndustryFusion-X on your machines. Includes
                    essential services for robust operation and data management.
                </p>
            </div>
        </div>
        <button className="global-button is-blue" disabled>Buy PDT Gateway</button>
    </div>
);

const getGreetings = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

const DashboardPage = () => {
    const [userName, setUserName] = useState("User");
    const [mounted, setMounted] = useState(false);
    const toast = useRef<Toast>(null);
    const router = useRouter()
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const data = await getAccessGroup();
                if (!data) {
                    showToast(toast, "error", "Error", "No user data found");
                    return;
                }
                const fullName = data.user_name || "User";
                const firstName = fullName.trim().split(" ")[0];
                setUserName(firstName);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.data?.message) {
                    showToast(toast, "error", "Error", error.response.data.message);
                } else {
                    showToast(toast, "error", "Error", "Error fetching user data");
                }
            } finally {
                setMounted(true);
            }
        };

        fetchUserData();
    }, []);

    if (!mounted) return null;

    return (
        <div className="dashboard-cont">
            <Toast ref={toast} />
            <div className="dashboard-content-wrapper flex flex-column gap-6">
                <div className="flex justify-content-between align-items-center">
                    <div className="flex flex-column">
                        <h2 className="dashboard-heading">
                            {getGreetings()}, {userName} 👋
                        </h2>
                        <p className="dashboard-subheading">
                            Build the digital backbone of your product: semantic, structured, and interoperable for Industry 4.0
                        </p>
                    </div>
                    <img src="/tourstatic-page.svg" alt="Tour Guide Illustration" className="dashboard-hero-img" />
                </div>

                <div>
                    <div className="dashboard-section-title">Quick Actions</div>
                    <div className="flex flex-row mt-3 gap-4 flex-wrap">
                        <QuickActionCard
                            title="Create Process Data Twin"
                            description="Do you want to create Digital Product Passports for your products?"
                            icon="/grouphead-icon.svg"
                            buttonIcon="/add_on_plus.svg"
                            primaryAction="Create"
                            buttonIconSec="/mentoring (2).svg"
                            secondaryAction="Take a Tour Guide"
                            backgroundColor="#E9F6FE"
                            onPrimaryClick={() => router.push("/model-object/pdt-model")}
                            onSecondaryClick={() => alert("Tour Guide for PDT")}
                        />

                        <QuickActionCard
                            title="Create Digital Product Passports"
                            description="Do you want to create Digital Product Passports for your products?"
                            icon="/hive.svg"
                            primaryAction="Go to FusionPass"
                            buttonIcon="/link-square.svg"
                            secondaryAction="Take a Tour Guide"
                            buttonIconSec="/mentoring (2).svg"
                            onPrimaryClick={() =>
                                router.push(
                                    process.env.NEXT_PUBLIC_ENVIRONMENT === 'dev'
                                    ? 'https://dev-platform.industry-fusion.com/dashboard'
                                    : 'https://platform.industry-fusion.com/dashboard'
                                )
                            }

                            onSecondaryClick={() => alert("Tour Guide for DPP")}
                        />
                    </div>

                    <FeatureBanner />
                    <Datatable toggleColor={() => {}} isBlue={false} />
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
