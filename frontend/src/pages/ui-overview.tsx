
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
import AssetDetailsCard from "../components/assetOverview/asset-view";
import Footer from "../components/footer";
import { Toast, ToastMessage } from "primereact/toast";
import { Asset } from "@/interfaces/assetTypes";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import OverviewHeader from "@/components/uiOverview/overview-header";
import { filterAssets } from "@/utility/assetTable";
import { AppDispatch, RootState } from '@/redux/store';
import { useDispatch, useSelector } from 'react-redux';
import "../styles/asset-overview.css";
import { getAccessGroup } from "@/utility/indexed-db";
import { assetsLoading, fetchAssetsRedux } from "@/redux/asset/assetsSlice";
import axios from "axios";
import OverviewCards from "@/components/uiOverview/overview-cards";
import OverviewTable from "@/components/uiOverview/overview-table";
import OverviewTableHeader from "@/components/uiOverview/overview-table-header";
import LoadingScreen from "@/components/loader/block-ui-loader";

const UiOverView: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const assets = useSelector((state: RootState) => state.assetsSlice.assets);
  const status = useSelector((state: RootState) => state.assetsSlice.status);
  const error = useSelector((state: RootState) => state.assetsSlice.error);
  const loaded = useSelector((state: RootState) => state.assetsSlice.loaded);
  const cm = useRef<any>(null);
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Asset | null>(null);
  const [showSelectedAsset, setShowSelectedAsset] = useState(false);
  const [selectedRowsPerPage, setSelectedRowsPerPage] = useState<string>("6");
  const [assetCount, setAssetCount] = useState(0);
  const [showExtraCard, setShowExtraCard] = useState<boolean>(false);
  const [globalFilterValue, setGlobalFilterValue] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(0);
  const dataTableCardWidth = showExtraCard ? "70%" : "100%";
  const { t } = useTranslation(["overview", "placeholder"]);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [selectedAssets, setSelectedAssets] = useState<Asset[]>([]);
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
  const [expandValue, setExpandValue] = useState({});
  const [isBlue, setIsBlue] = useState(false);

 
  const toggleExpansion = (key: string) => {
    setExpandValue((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };
  const toggleColor = () => {
    setIsBlue(!isBlue);
  };


  const fetchAccessGroup = async () => {
    try {
      const data = await getAccessGroup();
      setAccessgroupIndexedDb(data);
    } catch (error) {
      console.error("Failed to fetch access group:", error);
      if (axios.isAxiosError(error)) {
        showToast('error', 'Error', error.response?.data.message);
      } else {
        showToast("error", "Error", "Failed to fetch access group data");
      }
    }
  };

  const handleClick = (event: React.MouseEvent, rowData: Asset) => {
    event.preventDefault();
    setSelectedProduct(rowData);
    if (cm.current) {
      cm.current.show(event);
    }
  };

  const assetIdBodyTemplate = (rowData: any) => {
    const key = expandValue[rowData?.id] || false;
    const formatId = (id:string) => {
      if (!id) return '';
      if (key) return id; 
      
      const prefix = 'urn:ifric';
      const lastNine = id.slice(-9);
      return (
        <span className="formatted-id">
          <span className="id-prefix">{prefix}</span>
          <span className="id-dots">...</span>
          <span className="id-suffix">{lastNine}</span>
        </span>
      );
    };
    
    return (
      <div style={{ width: "220px" }}>
        <div
          className="flex gap-1 justify-content-left align-items-center tr-text"
          style={{ width: "271px" }}
        >
          <p className={key ? "expand-id-text" : "id-text1"}>{formatId(rowData.id)}</p>
          <button className="transparent-btn">
            <img src="/id-copy.svg" alt="copy-icon" />
          </button>

          {/* <button
            onClick={() => toggleExpansion(rowData?.id)}
            className="transparent-btn"
          >
            <i className="pi pi-angle-down"></i>
          </button> */}
        </div>
      </div>
    );
  };

  const qrCodeTemplate = (rowData: Asset) => {
    return (
      <button  className="transparent-btn">
        <img src="/qr-code-2.svg" alt="qr-icon" style={{ cursor: "pointer" }} />
      </button>
    );
  };

  const actionItemsTemplate = (rowData: Asset) => {
    return (
      <button
        className="context-menu-icon-btn"
         onClick={(e) => handleClick(e, rowData)}
      >
        <img
          src="/context-menu.svg"
          alt="context-menu-icon"
          className="context-menu-icon"
        />
      </button>
    );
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

  const onPage = (event: any) => {
    setCurrentPage(event.first / event.rows);
  };
  
  const handleRowsPerPageChange = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    setSelectedRowsPerPage(parseInt(target.value));
    setCurrentPage(0); // Reset to first page when changing rows per page
};

  useEffect(() => {
    const storedValue = localStorage.getItem("selectedRowsPerPage");
    if (storedValue) {
      setSelectedRowsPerPage(storedValue);
    }
    dispatch(fetchAssetsRedux());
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

        const options = ["6", "10", "24"].map((value) => {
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
  }, [selectedRowsPerPage,  handleRowsPerPageChange]);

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
    filteredAssets?.length > 0 ? filteredAssets : assets,
    selectedFilters,
    activeTab
  );


  // if (status === 'loading') {
  //   return <div>Loading...</div>;
  // }

  console.log("filteredAssets here",filteredAssets);
  

  return (
    <div className="container">
      <Toast ref={toast} />
      <div className="flex">
          <Sidebar />
        <div className={`asset-overview ${showExtraCard ? "asset-overview-sidebar-expand" : ""}`}>
          <Navbar navHeader={activeTab === "Assets" ? "IFRIC Eco-system Assets" : "Model Overview"} />
          <OverviewHeader
            assetCount={activeTab === "Assets" ? filteredAssets?.length : 0}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            accessgroupIndexDb={accessgroupIndexDb}
            showToast={showToast}
          />
          <OverviewCards />
          <div className="flex gap-2 hide-text-container">
          <p className="hide-text">Hide DPP Monitor</p>
          <img src="/blue-arrow-down.svg" alt="blue-arrow-down" />
          </div>
          
          <div>
          <OverviewTableHeader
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
           <div
              style={{
                marginBottom: "30px",
                position:"relative"
              }}
            >
          <div>
          {!loaded ? (
                <div className="model-table-loader">
                  <LoadingScreen/>
                  </div>
              ) : filterAssetsData.length >= 0 && (
          <OverviewTable 
            currentPage={currentPage}
            selectedRowsPerPage={selectedRowsPerPage}
            enableReordering={enableReordering}
            selectedAssets={selectedAssets}
            setSelectedAssets={setSelectedAssets}
            handleSelect={handleSelect}
            setShowSelectedAsset={setShowSelectedAsset}
            setSelectedProduct={setSelectedProduct}
            selectedProduct={selectedProduct}
            cm={cm}
            selectedGroupOption={selectedGroupOption}
            t={t}
            toggleColor={toggleColor}
            isBlue={isBlue}
            assetIdBodyTemplate={assetIdBodyTemplate}
            assetsData={filterAssetsData}
            activeTab={activeTab}
            actionItemsTemplate={actionItemsTemplate}
            qrCodeTemplate={qrCodeTemplate}
            toast={toast}
            onPage={onPage} 
          />
              )}
          </div>
          </div>
          </div>
          

          {/* <div style={{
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
          </div> */}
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
        "settings"
      ])),
    },
  };
}

export default UiOverView;
