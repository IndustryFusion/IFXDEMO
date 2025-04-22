import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { TabPanel, TabView } from "primereact/tabview";
import axios from "axios";
import { importAssets } from "@/utility/asset";

type overviewHeaderProps = {
  assetCount: number;
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  accessgroupIndexDb: any;
  showToast: any;
};

const OverviewHeader: React.FC<overviewHeaderProps> = ({
  assetCount,
  activeTab,
  setActiveTab,
  accessgroupIndexDb,
  showToast
}) => {
  const { t } = useTranslation(["overview", "placeholder"]);
  const router = useRouter();

  const handleCreateAssetClick = () => {
    router.push("/asset/create/create-asset"); // This will navigate to the /templates
  };

  const handleImportAsset = async () => {
    try {
      const response = await importAssets();
      showToast('success', 'Success', response?.data.message);
    } catch(error: any) {
      console.error("Failed to fetch access group:", error);
      if (axios.isAxiosError(error)) {
        showToast('error', 'Error', error.response?.data.message);
      } else {
        showToast("error", "Error", "Failed to import assets");
      }
    }
  }
  const tooltipContent = "You don't have access";
  return (
    <>
      <div className="asset-header">
        <div className="flex justify-content-between">
          <div className="flex">
            <p className="total-assets-text">
              <span className="asset-count mr-1">{assetCount}</span>
              <span className="asset-text">Products</span>
            </p>

            <div>
              <TabView
                className="asset-tabs"
                activeIndex={activeTab === "Assets" ? 0 : 1}
                // onTabChange={(e) =>
                //   setActiveTab(e.index === 0 ? "Assets" : "Models")
                // }
              >
                <TabPanel header="Active"></TabPanel>
                <TabPanel header="Draft"></TabPanel>
                <TabPanel header="Archived"></TabPanel>
              </TabView>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              className="add-asset-btn flex justify-content-center align-items-center border-none black_button_hover"
              disabled={!accessgroupIndexDb?.access_group?.create} 
              tooltip={!accessgroupIndexDb?.access_group?.create ? tooltipContent : undefined}
              tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
              onClick={() => handleImportAsset()}
            >
              Import Models
              <img src="/plus-icon.svg" alt="plus icon" />
            </Button>
            <Button
              className="add-asset-btn flex justify-content-center align-items-center border-none black_button_hover"
             // onClick={handleCreateAssetClick}
              disabled={!accessgroupIndexDb?.access_group?.create} 
              tooltip={!accessgroupIndexDb?.access_group?.create ? tooltipContent : undefined}
              tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
            >
              Create
              <img src="/plus-icon.svg" alt="plus icon" />
            </Button>
            <Button className="grey-asset-btn flex justify-content-center align-items-center border-none grey_button_hover">
                Actions
                <img 
                className="ml-2"
                src="/action-icon.svg" alt="plus icon" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OverviewHeader;
