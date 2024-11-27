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

import React, { useEffect, useRef, useState } from "react";
import { Card } from "primereact/card";
import "primereact/resources/primereact.min.css";
import "primeflex/primeflex.css";
import "primereact/resources/themes/saga-blue/theme.css";
import { TabPanel, TabView } from "primereact/tabview";
import { Asset } from "@/interfaces/assetTypes";
import { Button } from "primereact/button";
import { Toast, ToastMessage } from "primereact/toast";
import "../../styles/asset-view.css";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { fetchAssetById } from "@/utility/asset";
import axios from "axios";

interface AssetDetailsCardProps {
  asset: string | undefined;
  setShowExtraCard: any;
  templateId?: any;
}
type ExpandValue = {
  [key: string]: boolean;
};

export default function AssetDetailsCard({
  asset,
  setShowExtraCard, 
}: AssetDetailsCardProps) {
  const [general, setGeneral] = useState<Record<string, any>>({});
  const [eclass, setEclass] = useState<Record<string, any>>({});
  const [edgeData, setEdgeData] = useState<Record<string, any>>({});
  const [relationsData, setRelationsData] = useState<Record<string, any>>({});
  const [expandValue, setExpandValue] = useState<ExpandValue>({});
  const toast = useRef<any>(null);
  const { t } = useTranslation("overview");
  const router = useRouter();
  const [activeViewTab, setActiveViewTab] = useState("General");
  const { query } = router;

  useEffect(() => {
    if (query.tab) {
      const tab = Array.isArray(query.tab) ? query.tab[0] : query.tab || "General";
      setActiveViewTab(tab);
    }
  }, [query.tab]);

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

  const fetchAsset = async () => {
    try {
      const response = await fetchAssetById(asset);
      
      if(response && Object.keys(response.data).length > 0) {
        let generalData: Record<string, any> = {
          id: response.data.id,
          type: response.data.type
        }, eclassData: Record<string, any> = {},  edgeData: Record<string, any> = {},  relationsData: Record<string, any> = {};
        for (let key in response.data) {
          const context ="https://industry-fusion.org/base/v0.1/segment";   
          const segmentType = response.data[key][context]?.value;
          if ( (segmentType === 'identification' || segmentType == 'documentation' || segmentType === 'parameter' || segmentType === 'realtime') && !key.includes("eclass#")) {
            let actualKey = key.split('/').pop();
            if(actualKey) {
              const unitKey = Object.keys(response.data[key]).find(key => key.includes("unit"));
              const unit = unitKey ? response.data[key][unitKey].value : '';
              generalData[actualKey] = {
                value: response.data[key].value,
                unit 
              };
            }
          }

          if (segmentType === 'realtime') {
            let actualKey = key.split('/').pop();
            if (actualKey) {
              const unitKey = Object.keys(response.data[key]).find(key => key.includes("unit"));
              const unit = unitKey ? response.data[key][unitKey].value : '';
              edgeData[actualKey] = {
                value: response.data[key].value,
                unit 
              };
            }
          }
        
          if (segmentType === 'component') {
            let actualKey = key.split('/').pop();
            if (actualKey) {
              // Remove 'has' from the actualKey
              actualKey = actualKey.replace(/^has/, '');

              const classValue = response.data[key]["https://industry-fusion.org/base/v0.1/class"]?.value || '';
              const relationType = response.data[key]["https://industry-fusion.org/base/v0.1/relationship_type"]?.value || '';
              const unitKey = Object.keys(response.data[key]).find(key => key.includes("unit"));
              const unit = unitKey ? response.data[key][unitKey].value : '';

              relationsData[actualKey] = {
                value: response.data[key].value,
                class: classValue,
                relation_type: relationType,
                unit
              };
            }
          }


          if(key.includes("eclass#")) {
            let actualKey = key && key.split('#').pop();
            const unitKey = Object.keys(response.data[key]).find(key => key.includes("unit"));
            const unit = unitKey ? response.data[key][unitKey].value : '';
            if(actualKey){
              eclassData[actualKey] = {
                value: response.data[key].value,
                unit 
              };
            }
          }
        }
        setGeneral(generalData);
        setEclass(eclassData);
        setEdgeData(edgeData);
        setRelationsData(relationsData);
      }
    } catch (error: any) {
      console.error(error);
      showToast("error", "Error", "Fetching template schema");
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message );
      } else {
        showToast("error", "Error", "Error Fetching template schema");
      }
    }
  }
  useEffect(() => {
    if(asset) {
      fetchAsset();
    }
  }, [asset]);

  const toggleExpansion = (key: string) => {
    if (key) {
      setExpandValue((prevState) => ({
        ...prevState,
        [key]: !prevState[key],
      }));
    }
  };

  const renderGeneralContent = (): JSX.Element => {
    let visibleRowIndex = 0; // Initialize a counter for visible rows
    return (
      <div key={general?.id} className="tab-content">
        {general && Object.entries(general).map(([key, data]) => {
          // Determine row class based on the count of visible rows
          const textValue = expandValue[key] || false;
          const rowClass = visibleRowIndex % 2 === 0 ? 'list-row-even' : 'list-row-odd';
          visibleRowIndex++; // Increment the visible row index
          return (
            <ul key={key} style={{ listStyleType: 'none', padding: 0, margin: 0 }} >
              <li className={`py-2 px-2 ${rowClass}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="flex justify-content-between align-items-center" style={{ width: '100%', padding: '1vh 2vw',borderBottom: "1px solid #e6e6e6"  }}>
                    <div className="flex align-items-center">
                      <label className="text-900 font-medium -ml-4 ">
                        {key.split("_").map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ")}
                      </label>
                      <span className="ml-1 text-gray-500">{data.unit}</span>
                    </div>
                    {data.value?.length > 30 ? 
                      <div className="flex gap-1">
                          {<p className={textValue ? "expand-asset-view-text" : "asset-view-text"}>{data.value}</p>
                        }
                      
                    <button
                      onClick={() => toggleExpansion(key)}
                      className="transparent-btn"
                    >
                      <i className="pi pi-angle-down"></i>
                    </button>
                      </div>
                    : 
                    (
                      (key === "id" || key === "type") ? (
                        <div className="flex gap-1">
                        <p className={textValue ? "expand-asset-view-text" : "asset-view-text"}>{data}</p>
                        <button
                        onClick={() => toggleExpansion(key)}
                        className="transparent-btn"
                      >
                        <i className="pi pi-angle-down"></i>
                      </button>
                      </div>
                      ) : (
                        <p className="asset-view-not-expand">{data.value}</p>
                      )
                    )
                    }
                </div>
              </li>
            </ul>
          )
      })}
      </div>
    );
  };

  const renderEclassContent = (): JSX.Element => {
    let visibleRowIndex = 0; 
    return (
      <div key={general?.id} className="tab-content">
        {eclass &&
          Object.entries(eclass).map(([key, data]) => {
            // Determine row class based on the count of visible rows
            let modifiedKey = key.replace("eclass:", "").split('_') .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
            const textValue = expandValue[key] || false;
            const rowClass =
              visibleRowIndex % 2 === 0 ? "list-row-even" : "list-row-odd";
            visibleRowIndex++; // Increment the visible row index
            return (
              <ul
                key={key}
                style={{ listStyleType: "none", padding: 0, margin: 0 }}
              >
                <li
                  className={`py-2 px-2 ${rowClass}`}
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <div 
                    style={{ width: "100%", padding: "1vh 2vw",borderBottom: "1px solid #e6e6e6" }}
                  >
                      <label className="text-900 font-medium -ml-4 ">
                        {modifiedKey}
                      </label>
                      <span className="ml-1 text-gray-500">{data.unit}</span>
                      </div>
                    {data.value?.length > 21 ? 
                      <div className="flex gap-1">
                      <p className={textValue ? "expand-asset-view-text" : "asset-view-text"}>{data.value}</p>
                    <button
                      onClick={() => toggleExpansion(key)}
                      className="transparent-btn"
                    >
                      <i className="pi pi-angle-down"></i>
                    </button>
                     </div>
                    : 
                     <p className="asset-view-not-expand">{data.value}</p>
                    }
                
              </li>
            </ul>
          )
      })}
      </div>
    );
  };

  const renderEdgeContent = (): JSX.Element => {
    let visibleRowIndex = 0;
    return (
      <div key={edgeData?.id} className="tab-content">
        {edgeData && Object.entries(edgeData).map(([key, data]) => {
          const textValue = expandValue[key] || false;
          const rowClass = visibleRowIndex % 2 === 0 ? 'list-row-even' : 'list-row-odd';
          visibleRowIndex++;
          return (
            <ul key={key} style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
              <li className={`py-2 px-2 ${rowClass}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="flex justify-content-between align-items-center" style={{ width: '100%', padding: '1vh 2vw', borderBottom: "1px solid #e6e6e6" }}>
                  <div className="flex align-items-center">
                    <label className="text-900 font-medium -ml-4">
                      {key.split("_").map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ")}
                    </label>
                    <span className="ml-1 text-gray-500">{data.unit}</span>
                  </div>
                  {data.value?.length > 21 ? (
                    <div className="flex gap-1">
                      <p className={textValue ? "expand-asset-view-text" : "asset-view-text"}>{data.value}</p>
                      <button
                        onClick={() => toggleExpansion(key)}
                        className="transparent-btn"
                      >
                        <i className="pi pi-angle-down"></i>
                      </button>
                    </div>
                  ) : (
                    <p className="asset-view-not-expand">{data.value}</p>
                  )}
                </div>
              </li>
            </ul>
          );
        })}
      </div>
    );
  };

  const renderRelationsContent = (): JSX.Element => {
    return (
      <div key={relationsData?.id} className="tab-content">
        <div className="relation-header-grid">
          <div className="relation-header">Relation</div>
          <div className="relation-header">Class</div>
          <div className="relation-header">Relation Type</div>
        </div>
        {relationsData &&
          Object.entries(relationsData).map(([key, data]) => {
            return (
              <div key={key} className="relation-grid">
                <div className="relation-item">{key.split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(' ')}</div>
                <div className="relation-item">{data.class}</div>
                <div className="relation-item">{data.relation_type}</div>
              </div>
            );
          })}
      </div>
    );
  };



  return (
    <>
      <Toast ref={toast} />
      <div className=" asset-view-card" >
        <div className=" asset-card">
          <div className="flex justify-content-between  asset-view-header">
            <h2 className="mr-2"> {"Asset Details"}</h2>
            <TabView
              style={{ marginTop: "0.4rem" }}
              activeIndex={
                activeViewTab === "General"
                  ? 0
                  : activeViewTab === "Eclass"
                  ? 1
                  : activeViewTab === "Edge"
                  ? 2
                  : 3
              }
              onTabChange={(e) => {
                const tabIndex = e.index;
                const tabName =
                  tabIndex === 0
                    ? "General"
                    : tabIndex === 1
                    ? "Eclass"
                    : tabIndex === 2
                    ? "Edge"
                    : "Relations";
                setActiveViewTab(tabName);
              }}

            >
              <TabPanel header="General"> </TabPanel>
              <TabPanel header="Eclass"></TabPanel>
              <TabPanel header="Edge Attributes(Realtine)"></TabPanel>
              <TabPanel header="Component (Relations) "></TabPanel>
            </TabView>
            <Button
              icon="pi pi-times"
              text
              className="p-button-rounded p-button-secondary p-button-sm"
              onClick={() => setShowExtraCard(false)}
              style={{ marginTop: "0.1rem", fontSize: "2rem" }}
            />
          </div>
          {activeViewTab === "General" && renderGeneralContent()}
          {activeViewTab === "Eclass" && renderEclassContent()}
          {activeViewTab === "Edge" && renderEdgeContent()}
          {activeViewTab === "Relations" && renderRelationsContent()}
        </div>
      </div>
    </>
  );
}
