import React from "react";
import "primeflex/primeflex.css";
import "../styles/dashboardpage.css";

type QuickActionCardProps = {
    title: string;
    description: string;
    icon: string;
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
    primaryAction,
    secondaryAction,
    onPrimaryClick,
    onSecondaryClick,
    backgroundColor = "#F2F4F7",
}: QuickActionCardProps) => (
    <div
        className="dashboard-quick-action-card flex flex-column justify-content-between p-3"
        style={{ backgroundColor }}
    >
        <div>
            <div className="flex align-items-center gap-2 mb-2">
                <img src={icon} alt={`${title} icon`} className="dashboard-icon" />
                <div className="dashboard-card-title">{title}</div>
            </div>
            <p className="dashboard-card-description">{description}</p>
        </div>
        <div className="dashboard-card-actions flex gap-2">
            <button className="dashboard-btn-primary" onClick={onPrimaryClick}>
                {primaryAction}
            </button>
            <button className="dashboard-btn-secondary" onClick={onSecondaryClick}>
                {secondaryAction}
            </button>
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
        <button className="dashboard-banner-cta">Buy PDT Gateway</button>
    </div>
);

const RecentlyAddedTable = () => (
    <div className="dashboard-recent-products mt-5">
        <div className="flex justify-content-between align-items-center mb-3">
            <h3 className="dashboard-section-title">Recently added Product Models</h3>
            <a href="#" className="dashboard-link">View all Process Data Twin &nbsp;→</a>
        </div>
        <table className="dashboard-product-table">
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Product Type</th>
                    <th>Brand</th>
                    <th>Created</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td className="product-name">
                        <img src="/warning.svg" alt="" className="product-warning-icon" />
                        <img src="/product-img.svg" alt="" className="product-thumbnail" />
                        <span>Brummbrumm 500</span>
                    </td>
                    <td>Body Lotion</td>
                    <td><span className="product-brand">Le Voá</span></td>
                    <td>10.12.2024 12:31</td>
                    <td>⋯</td>
                </tr>
                <tr>
                    <td className="product-name">
                        <img src="/warning.svg" alt="" className="product-warning-icon" />
                        <img src="/product-img.svg" alt="" className="product-thumbnail" />
                        <span>Brummbrumm 500 + Drill</span>
                    </td>
                    <td>Body Lotion</td>
                    <td><span className="product-brand">Le Voá</span></td>
                    <td>14.12.2024 16:29</td>
                    <td>⋯</td>
                </tr>
                <tr>
                    <td className="product-name">
                        <img src="/product-img.svg" alt="" className="product-thumbnail" />
                        <span>Brummbrumm 500 + Laser Head</span>
                    </td>
                    <td>Body Lotion</td>
                    <td><span className="product-brand">Le Voá</span></td>
                    <td>14.12.2024 16:29</td>
                    <td>⋯</td>
                </tr>
            </tbody>
        </table>
    </div>
);

const DashboardPage = () => (
    <div className="dashboard-cont">
        <div className="dashboard-content-wrapper flex flex-column gap-4 px-4 py-4">
            <div className="flex justify-content-between align-items-center">
                <div className="flex flex-column">
                    <h2 className="dashboard-heading">Good afternoon, Barry 👋</h2>
                    <p className="dashboard-subheading">
                        IFRIC is your homebase for Digital Product Passports and Industry 4.0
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
                        primaryAction="+ Create"
                        secondaryAction="Take a Tour Guide"
                        backgroundColor="#E9F6FE"
                        onPrimaryClick={() => alert("Create PDT")}
                        onSecondaryClick={() => alert("Tour Guide for PDT")}
                    />

                    <QuickActionCard
                        title="Create Digital Product Passports"
                        description="Do you want to create Digital Product Passports for your products?"
                        icon="/hive.svg"
                        primaryAction="Go to FusionPass"
                        secondaryAction="Take a Tour Guide"
                        onPrimaryClick={() => alert("Go to FusionPass")}
                        onSecondaryClick={() => alert("Tour Guide for DPP")}
                    />
                </div>

                <FeatureBanner />
                <RecentlyAddedTable />
            </div>
        </div>
    </div>
);

export default DashboardPage;
