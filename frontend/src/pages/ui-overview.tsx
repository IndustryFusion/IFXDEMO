
//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React, { useState, useEffect, useRef, CSSProperties } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import AssetDetailsCard from "../components/assetOverview/asset-view";
import Footer from "../components/footer";
import { Toast, ToastMessage } from "primereact/toast";
import { Asset } from "@/interfaces/assetTypes";
import Cookies from "js-cookie";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import OverviewHeader from "@/components/assetOverview/overview-header";
import { filterAssets } from "@/utility/assetTable";
import AssetCards from "@/components/assetOverview/asset-cards";
import TableHeader from "@/components/assetOverview/table-header";
import { AppDispatch, RootState } from '@/redux/store';
import { useDispatch, useSelector } from 'react-redux';
import "../styles/asset-overview.css";
import { getAccessGroup } from "@/utility/indexed-db";
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";

const UiOverView: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const assets = useSelector((state: RootState) => state.assetsSlice.assets);
  const status = useSelector((state: RootState) => state.assetsSlice.status);
  const error = useSelector((state: RootState) => state.assetsSlice.error);

  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Asset | null>(null);
  const [showSelectedAsset, setShowSelectedAsset] = useState(false);
  const [selectedRowsPerPage, setSelectedRowsPerPage] = useState<string>("6");
  const [assetCount, setAssetCount] = useState(0);
  const [showExtraCard, setShowExtraCard] = useState<boolean>(false);
  const [globalFilterValue, setGlobalFilterValue] = useState<string>("");
  const dataTableCardWidth = showExtraCard ? "70%" : "100%";
  const { t } = useTranslation(["overview", "placeholder"]);
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [groupOptions] = useState([
    { label: "Product Type", value: "type" },
    { label: "Manufacturer", value: "asset_manufacturer_name" },
  ]);
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<any>(null);
  const { query } = router;
  const [activeTab, setActiveTab] = useState(Array.isArray(query.tab) ? query.tab[0] : (query.tab || "Assets"));
  const [enableReordering, setEnableReordering] = useState(false);

  const fetchAccessGroup = async () => {
    try {
      const data = await getAccessGroup();
      setAccessgroupIndexedDb(data);
    } catch (error) {
      console.error("Failed to fetch access group:", error);
      showToast("error", "Error", "Failed to fetch access group data");
    }
  };
  
  useEffect(() => {
    if (query.tab) {
      const tab = Array.isArray(query.tab) ? query.tab[0] : (query.tab || "Assets");
      setActiveTab(tab);
    }
    fetchAccessGroup();
  }, [query.tab]);

  const dataTableStyle: CSSProperties = {
    flexGrow: 1,
    overflow: "auto",
  };


  const handleRowsPerPageChange = (event: any) => {
    setSelectedRowsPerPage(event.target.value);
  };

  useEffect(() => {
    if (Cookies.get("login_flag") === "false") {
      router.push("/login");
    } else {
      const storedValue = localStorage.getItem("selectedRowsPerPage");
      if (storedValue) {
        setSelectedRowsPerPage(storedValue);
      }
      dispatch(fetchAssetsRedux());
    }
  }, [dispatch, router]);

  useEffect(() => {
    if (status === 'succeeded') {
      setFilteredAssets(assets);
      setAssetCount(assets.length);
    } else if (status === 'failed') {
      showToast("error", "Error", "Fetching assets");
      console.error("Error fetching assets:", error);
    }
  }, [assets, status, error]);

  useEffect(() => {
    localStorage.setItem("selectedRowsPerPage", String(selectedRowsPerPage));

    const paginator = document.querySelector(".p-paginator");
    if (paginator) {
      let selectElement: HTMLSelectElement | null = paginator.querySelector("select");
      if (!selectElement) {
        selectElement = document.createElement("select");
        selectElement.value = selectedRowsPerPage;
        selectElement.onchange = handleRowsPerPageChange;
        selectElement.classList.add("paginator-dropdown-row");

        const options = ["12", "18", "24"].map((value) => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = value;
          if (value === selectedRowsPerPage) option.setAttribute("selected", "");
          return option;
        });

        options.forEach((option) => selectElement?.appendChild(option));
        paginator.insertAdjacentElement("beforeend", selectElement);
      } else {
        selectElement.value = selectedRowsPerPage;
      }
    }
  }, [selectedRowsPerPage]);

  const handleSelect = (rowData: Asset) => {
    setShowExtraCard(true);
    setSelectedProduct(rowData);
  };

  const showToast = (
    severity: ToastMessage["severity"],
    summary: string,
    message: string
  ) => {
    toast.current?.show({
      severity: severity,
      summary: summary,
      detail: message,
      life: 8000,
    });
  };

  const onFilter = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setGlobalFilterValue(value);

    if (value.length === 0) {
      setFilteredAssets(assets);
    } else {
      const newFilteredAssets = assets.filter((asset) =>
        Object.values(asset).some(
          (field) => 
            typeof field === 'string' && 
            field.toLowerCase().includes(value)
        )
      );
      setFilteredAssets(newFilteredAssets);
    }
  };

  const filterAssetsData = filterAssets(
    filteredAssets.length > 0 ? filteredAssets : assets,
    selectedFilters,
    activeTab
  );

  // if (status === 'loading') {
  //   return <div>Loading...</div>;
  // }

  return (
    <div className="container">
      <Toast ref={toast} />
      <div className="flex">
        <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}>
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className={`asset-overview ${isSidebarExpand ? "" : "asset-overview-expand"} ${isSidebarExpand && showExtraCard ? "asset-overview-sidebar-expand" : ""}`}>
          <Navbar navHeader={activeTab === "Assets" ? "IFRIC Eco-system Assets" : "Model Overview"} />
          <OverviewHeader
            assetCount={activeTab === "Assets" ? filteredAssets.length : 0}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            accessgroupIndexDb={accessgroupIndexDb}
          />
          <TableHeader
            enableReordering={enableReordering}
            setEnableReordering={setEnableReordering}
            selectedGroupOption={selectedGroupOption}
            setSelectedGroupOption={setSelectedGroupOption}
            globalFilterValue={globalFilterValue}
            onFilter={activeTab === "Assets" ? onFilter : undefined}
            selectedFilters={selectedFilters}
            setSelectedFilters={setSelectedFilters}
            groupOptions={groupOptions}
            tableData={activeTab === "Assets" ? assets : []}
            activeTab={activeTab}
          />
          <div style={{
            paddingLeft: "24px",
            position: "relative",
            display: "flex",
            height: "calc(70vh - 14px)",
          }}>
            <div style={{ ...dataTableStyle, width: dataTableCardWidth }}>
              <AssetCards
                assetsData={filterAssetsData}
                selectedRowsPerPage={selectedRowsPerPage}
                t={t}
                accessgroupIndexDb={accessgroupIndexDb}
                selectedGroupOption={selectedGroupOption}
                activeTab={activeTab}
                selectedFilters={selectedFilters}
                globalFilterValue={globalFilterValue}
              />
            </div>
            {showExtraCard && (
              <div style={{ width: "30%" }}>
                <AssetDetailsCard
                  asset={selectedProduct}
                  setShowExtraCard={setShowExtraCard}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "overview",
        "placeholder",
      ])),
    },
  };
}

export default UiOverView;
