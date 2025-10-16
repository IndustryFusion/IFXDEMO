import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import "../styles/dashboard.css";
import "../styles/asset-overview.css"
import DashboardPage from "./dashboardPage";

const Dashboard = () => {
  return (
    <>
      <div className="dashboard-content">
        <DashboardPage />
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
        "navigation",
        "asset",
        "settings"
      ])),
    },
  };
}
export default Dashboard;
