import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import"../styles/dashboard.css";
import "../styles/asset-overview.css"
import { useState } from "react";
import DashboardCard from "@/components/dashboard/dashboard-cards";
import DashboardPanels from "@/components/dashboard/dashboard-panels";
import { FaChevronDown } from "react-icons/fa";
import { useRouter } from "next/router";

const Dashboard = () => {
    const [showOnboard, setShowOnboard] = useState(false);
    const router = useRouter();

    const handleDppCardClick = () => {
      router.push('/ui-overview'); 
    };
    
    const handlePdtCardClick = () => {
      router.push('/asset-overview'); 
    };

  return (
    <>
      <div className="flex ifric-dashboard">
          <Sidebar />
          <div className="main_content_wrapper">
          <div className="dashboard-container" style={{ width: "100%" }}>
          <div className="navbar_wrapper" style={{height: 'auto'}}>
          <Navbar />
          </div>
          <div className="dashboard-content">
            <div className="show-btn-container">
                <button className="show-btn"
                onClick={()=>setShowOnboard(!showOnboard)}
                >{showOnboard ? "Close onboarding tasks": "Show onboarding tasks"}</button>
            </div>
            <div className="onboard-container">
                <p className="onboard-heading">Welcome to IFX - Your hub to Industry 4.0 👋</p>
                {/* <p className="onboard-subheading">Complete these simple steps to get your company up and running.</p> */}
            </div>
            {showOnboard &&
             <DashboardPanels />
            }
            <div>
                <p className="card-header flex align-items-center">Quick Navigation <FaChevronDown 
                style={{marginLeft:"5px", fontSize:"11px", color:"2b2b2b"}}
                /></p>
                <div className="flex">
                <DashboardCard
                imgSrc={"/dashboard-images/passport.jpg"}
                heading={"Digital Product Pass"}
                content={" Do you wan’t to create Digital Product Passports for your products? Compliant with EU law and international standards. "}
                onClick={handleDppCardClick}
                />
                <DashboardCard
                imgSrc={"/dashboard-images/change-screen-mode.jpg"}
                heading={"Digital Twin"}
                content={"Add semantic data to your products and make them interoperable also in the digital worlds with almost no effort."}
                onClick={handlePdtCardClick}
                />
                <DashboardCard 
                imgSrc={"/dashboard-images/database-sync.jpg"}
                heading={"Data Room"}
                content={"Add semantic data to your products and make them interoperable also in the digital worlds with almost no effort."}
                />
                </div>
            </div>
          </div>
        </div>
          </div>
      </div>
    </>
  );
};


export async function getStaticProps({ locale }: { locale: string }) {
    return {
      props: {
        ...(await serverSideTranslations(locale, [
          "header",
          "overview",
          "placeholder",
          "navigation"
        ])),
      },
    };
  }
export default Dashboard;
