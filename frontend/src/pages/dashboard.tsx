import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import "../styles/dashboard.css";
import "../styles/asset-overview.css"
import { useState } from "react";
import DashboardCard from "@/components/dashboard/dashboard-cards";
import DashboardPanels from "@/components/dashboard/dashboard-panels";
import { FaChevronDown } from "react-icons/fa";
import { useRouter } from "next/router";
import DashboardPage from "./dashboardPage";

const Dashboard = () => {
  const [showOnboard, setShowOnboard] = useState(false);
  const router = useRouter();

  const handleDppCardClick = () => {
    router.push('/ui-overview');
  };

  const handlePdtCardClick = () => {
    router.push('/asset-overview');
  };

  const getGreetings = () => {
    const hour = new Date().getHours();
    if (hour < 12) return ("Good morning");
    if (hour < 18) return ("Good afternoon");
    return ("Good evening");
  }

  return (
    <>
      <div className="flex ifric-dashboard">
        <Sidebar />
        <div className="main_content_wrapper">
          <div className="dashboard-container" style={{ width: "100%" }}>
            <div className="navbar_wrapper" style={{ height: 'auto' }}>
              <Navbar />
            </div>
            <div className="dashboard-content">
              <DashboardPage/>
              {/* <div className="show-btn-container">
                <button className="show-btn"
                  onClick={() => setShowOnboard(!showOnboard)}
                >{showOnboard ? "Close onboarding tasks" : "Show onboarding tasks"}</button>
              </div> */}
              {/* <div className="heading-container">
                <div className="onboard-container">
                  <h2 className="heading-content">{getGreetings()}, Harry 👋 </h2>
                  <p className="onboard-heading">IFRIC is your homebase for Digital Product Passports and Industry 4.0</p>
                </div>
              </div> */}

              {/* {showOnboard &&
             <DashboardPanels />
            } */}

              {/* <div className="action-header">
                <div >
                  <p className="card-header flex align-items-center">Quick Actions</p></div>
                  <div style={{
                  display: "grid",
                  gridTemplateColumns:"1fr 1fr",
                  gap: "20px", 
                  marginTop: "20px",
                }}>
                  <DashboardCard
                    imgSrc={"/grouphead-icon.svg"}
                    heading="Create Process Data Twin"
                    content="Do you want to create Digital Product Passports for your products?"
                    backgroundColor= "var(--IF-X-Tint-Blue-50, #EBF5FA)"
                    buttons={[
                      {
                        label: "Create",
                        iconSrc: "/create-icon.svg",
                        onClick: handleDppCardClick,
                        style: {
                          backgroundColor: "#10182B",
                          color: "#fff",
                          border: "1px solid #10182B",
                        },
                      },
                      {
                        label: "Take a Tour Guide",
                        iconSrc: "/mentoring (1).svg",
                        onClick: () => alert("Tour Guide for Process Data Twin"),
                      },
                    ]}
                  />

                  <DashboardCard
                    imgSrc={"/hive.svg"}
                    heading="Create Digital Product Passports"
                    content="Do you want to create Digital Product Passports for your products?"
                    backgroundColor= "var(--White, #FFF)"
                    buttons={[
                      {
                        label: "Go to Fusion Pass",
                        iconSrc: "/link-square.svg",
                        onClick: handlePdtCardClick,
                        style: {
                          backgroundColor: "#10182B",
                          color: "#fff",
                          border: "1px solid #10182B",
                        },
                      },
                      {
                        label: "Take a Tour Guide",
                        iconSrc: "/mentoring (1).svg",
                        onClick: () => alert("Tour Guide for Process Data Twin"),
                      },
                    ]}
                  />

                  <div>Fusion Actions</div>
                </div>
              </div> */}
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
