import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import "../styles/dashboard.css";
import "../styles/asset-overview.css"
import DashboardPage from "./dashboardPage";

const Dashboard = () => {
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
              <DashboardPage />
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
