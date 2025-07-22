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
import { fetchAssetById, fetchModelObjectById } from "@/utility/asset-overview";
import { getDisplayValue } from "@/utility/form-util";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchTemplates, updateTemplateData } from "@/redux/templates/templatesSlice";
import { store } from '@/redux/store';

interface AssetDetailsCardProps {
  asset: string | undefined;
  setShowExtraCard: any;
  templateId?: any;
  activeTab: string;
}
type ExpandValue = {
  [key: string]: boolean;
};

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

export default function AssetDetailsCard({
  activeTab,
  asset,
  setShowExtraCard,
}: AssetDetailsCardProps) {
  const [eclass, setEclass] = useState<Record<string, any>>({});
  const [basicInfo, setBasicInfo] = useState<Record<string, any>>({});
  const [iffDocs, setIFFDocs] = useState<Record<string, any>>({});
  const [ingredients, setIngredients] = useState<Record<string, any>>({});
  const [resources, setResources] = useState<Record<string, any>>({});
  const [modelDescp, setModelDescp] = useState<Record<string, any>>({});
  const [dimensionPackg, setDimensionPackg] = useState<Record<string, any>>({});
  const [expandValue, setExpandValue] = useState<ExpandValue>({});
  const toast = useRef<any>(null);
  const { t } = useTranslation("overview");
  const router = useRouter();
  const [activeViewTab, setActiveViewTab] = useState("Basic Information");
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector(
    (state: RootState) => state.templates.templates
  );
  const templateDetails = useSelector(
    (state: RootState) => state.templates.templateDetails
  );
  const { query } = router;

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

  useEffect(() => {
    if (query.tab) {
      const tab = Array.isArray(query.tab)
        ? query.tab[0]
        : query.tab || "Basic Information";
      setActiveViewTab(tab);
    }
  }, [query.tab]);

  const fetchAsset = async () => {
    try {
      // Utility functions for mapping data
      const mapData = (
        data: Record<string, any>,
        contextType: string,
        targetData: Record<string, any>
      ) => {
        Object.entries(data).forEach(([key, value]) => {
          const context =
            value["https://industry-fusion.org/base/v0.1/segment"]?.value;

          if (context === contextType) {
            let actualKey = key.split("/").pop();
            if (actualKey?.startsWith("eclass#")) {
              actualKey = actualKey
                .replace("eclass#", "") // Remove "Eclass#"
                .replace(/^./, (char) => char.toUpperCase()); // Capitalize the first letter
            }
            const unitKey = Object.keys(value).find((k) => k.includes("unit"));
            const quantityKey = Object.keys(value).find((k) => k.includes("quantity"));
            const unit = unitKey ? value[unitKey]?.value : value[quantityKey]?.value;
            let displayValue;

            if (Array.isArray(value.value)) {
              // Handle array of strings
              if (value.value.every((item) => typeof item === "string")) {
          

                displayValue = value.value.join(", ");
              } else if (value.every((item) => typeof item === "object")) {
                // Handle array of objects
                displayValue = value
                  .map((obj) => {
                    const [name, val] = Object.entries(obj)[0];
                    return `${name} :: ${val}`;
                  })
                  .join(", ");
              }
            } else if (value.value !== undefined) {
              // Handle nested value property
              displayValue =
                value.value === "NULL" || value.value === ""
                  ? "--"
                  : value.value;
            } else {
              // Fallback for other types of values
              displayValue = value === "NULL" || value === "" ? "--" : value;
            }

            if (actualKey) {
              targetData[actualKey] = { value: displayValue, unit };
            }
          }
        });
      };

      const mapModelData = (
        modelPropertiesData: Record<string, any>,
        filteredProperties: any[],
        mappings: any[]
      ) => {
        filteredProperties.forEach(
          ({ key, segment, unit: unitFromFiltered ,quantity}) => {
            const value = modelPropertiesData[key];
            if (value !== undefined) {
              let displayValue;

              // Handle array of objects as value
              if (
                Array.isArray(value) &&
                value.every((item) => typeof item === "object")
              ) {
                displayValue = value
                  .map((obj) => {
                    const [name, val] = Object.entries(obj)[0];
                    return `${name} :: ${val}`;
                  })
                  .join(", "); // Combine multiple entries with a comma
              } else if (
                Array.isArray(value) &&
                value.every((item) => typeof item === "string")
              ) {
                displayValue = value.join(", ");
              } else {
                // Fallback for other types of values
                displayValue = value === "NULL" || value === "" ? "--" : value;
              }

              const targetMapping = mappings.find(
                (mapping) => mapping.context === segment
              );

              if (targetMapping) {
                let actualKey = key.split("/").pop();
                if (actualKey?.startsWith("eclass#")) {
                  actualKey = actualKey.replace("eclass#", "").replace(/^./, (char) => char.toUpperCase()); 
                }
                if (actualKey) {
                  const unit = unitFromFiltered || ""||quantity;
                  targetMapping.target[actualKey] = {
                    value: displayValue,
                    unit,
                  };
                }
              }
            }
          }
        );
      };

      const initializeMappings = () => {
        const basicInfoData = {};
        const documentationData = {};
        const parametersData = {};
        const ingredientsData = {};
        const modelsDescrpData = {};
        const resourcesData = {};
        const dimensionsPckgData = {};

        const mappings = [
          { context: "identification", target: basicInfoData },
          { context: "documentation", target: documentationData },
          { context: "parameter", target: parametersData },
          { context: "content", target: ingredientsData },
          { context: "resource", target: resourcesData },
          { context: "model", target: modelsDescrpData },
          { context: "packaging", target: dimensionsPckgData },
        ];

        return {
          mappings,
          targets: {
            basicInfoData,
            documentationData,
            parametersData,
            ingredientsData,
            modelsDescrpData,
            resourcesData,
            dimensionsPckgData,
          },
        };
      };

      // Fetch data
      const isAssetTab = activeTab === "Assets";
      const response = isAssetTab
        ? await fetchAssetById(asset)
        : await fetchModelObjectById(asset);

      if (response && Object.keys(response.data).length > 0) {
   

        const {
          data: responseData,
          data: { id, type, _id },
        } = response;
        const { mappings, targets } = initializeMappings();
        const {
          basicInfoData,
          documentationData,
          parametersData,
          ingredientsData,
          modelsDescrpData,
          resourcesData,
          dimensionsPckgData,
        } = targets;

        // Populate basic information
        if (isAssetTab) {
          basicInfoData.id = id;
          basicInfoData.type = type;
          mappings.forEach(({ context, target }) =>
            mapData(responseData, context, target)
          );
        } else {
          basicInfoData._id = _id;
          basicInfoData.type = type;

          if (templates.length > 0) {
            let template = templateDetails[type];

            if(!template.parsedData) {
              const resultAction = await dispatch(updateTemplateData(template.title));
              if (updateTemplateData.fulfilled.match(resultAction)) {
                template = store.getState().templates.templateDetails[template.id];
              }
            }
            const filteredProperties = Object.entries(
              template?.parsedData?.properties || {}
            )
              .filter(([, value]) => value.segment || value.unit)
              .map(([key, value]) => ({
                key,
                segment: value.segment,
                unit: value.unit,
                quantity: value.quantity
              }));

            mapModelData(responseData.properties, filteredProperties, mappings);
          }
        }

        // Set states
        setBasicInfo(basicInfoData);
        setIFFDocs(documentationData);
        setIngredients(ingredientsData);
        setResources(resourcesData);
        setModelDescp(modelsDescrpData);
        setDimensionPackg(dimensionsPckgData);
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message);
      } else {
        showToast("error", "Error", "An unexpected error occurred");
      }
    }
  };

  useEffect(() => {
    if (asset) fetchAsset();
  }, [asset]);

  const toggleExpansion = (key: string) => {
    if (key) {
      setExpandValue((prevState) => ({
        ...prevState,
        [key]: !prevState[key],
      }));
    }
  };

  const renderTabContent = (
    data: Record<string, any>,
    keyPrefix: string
  ): JSX.Element => {
    let visibleRowIndex = 0; // Initialize a counter for visible rows
    return (
      <div key={keyPrefix} className="tab-content">
        {data &&
          Object.entries(data).map(([key, dataValue]) => {
            const textValue = expandValue[key] || false;
            const rowClass =
              visibleRowIndex % 2 === 0 ? "list-row-even" : "list-row-odd";
            visibleRowIndex++; // Increment the visible row index

            return (
              <ul
                key={`${keyPrefix}-${key}`}
                style={{ listStyleType: "none", padding: 0, margin: 0 }}
              >
                <li
                  className={`py-2 px-2 ${rowClass}`}
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <div
                    className="flex justify-content-between align-items-center"
                    style={{
                      width: "100%",
                      padding: "1vh 2vw",
                      borderBottom: "1px solid #e6e6e6",
                    }}
                  >
                    <div className="flex align-items-center">
                      <label className="text-900 font-medium -ml-4">
                        {key
                          .split("_")
                          .map(
                            (part) =>
                              part.charAt(0).toUpperCase() +
                              part.slice(1).toLowerCase()
                          )
                          .join(" ")}
                      </label>
                      <span className="ml-1 text-gray-500">
                        {dataValue.unit}
                      </span>
                    </div>
                    {getDisplayValue(dataValue.value || dataValue).length >
                    21 ? (
                      <div className="flex gap-1">
                        <p
                          className={
                            textValue
                              ? "expand-asset-view-text"
                              : "asset-view-text"
                          }
                        >
                          {getDisplayValue(dataValue.value || dataValue)}
                        </p>
                        <button
                          onClick={() => toggleExpansion(key)}
                          className="transparent-btn"
                        >
                          <i className="pi pi-angle-down"></i>
                        </button>
                      </div>
                    ) : (
                      <p className="asset-view-not-expand">
                        {getDisplayValue(dataValue.value || dataValue)}
                      </p>
                    )}
                  </div>
                </li>
              </ul>
            );
          })}
      </div>
    );
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="asset-view-card" style={{ width: "100%" }}>
        <div className="asset-card">
          <h1>{activeTab === "Assets" ? "Asset Details" : "Model Details"}</h1>
          <div className="flex justify-content-between asset-view-header">
            <div
              style={{
                width: "100%",
                overflowX: "auto",
                whiteSpace: "nowrap",
                marginTop: "0.4rem",
              }}
            >
              <TabView
              scrollable
                style={{
                  marginTop: "0.4rem",
                 
                }}
                activeIndex={(() => {
                  switch (activeViewTab) {
                    case "Basic Information":
                      return 0;
                    case "Documentation":
                      return 1;
                    case "Ingredients":
                      return 2;
                    case "Resources":
                      return 3;
                    case "Model Description":
                      return 4;
                    case "Dimensions & Packaging":
                      return 5;
                    default:
                      return 0;
                  }
                })()}
                onTabChange={(e) => {
                  const tabNames = [
                    "Basic Information",
                    "Documentation",
                    "Ingredients",
                    "Resources",
                    "Model Description",
                    "Dimensions & Packaging",
                  ];
                  setActiveViewTab(tabNames[e.index]);
                }}
              >
                <TabPanel header="Basic Information"> </TabPanel>
                <TabPanel header="Documentation"></TabPanel>
                <TabPanel header="Ingredients"> </TabPanel>
                <TabPanel header="Resources"> </TabPanel>
                <TabPanel header="Model Description"> </TabPanel>
                <TabPanel header="Dimensions & Packaging"> </TabPanel>
              </TabView>
            </div>

            <Button
              icon="pi pi-times"
              text
              className="p-button-rounded p-button-secondary p-button-sm"
              onClick={() => setShowExtraCard(false)}
              style={{ marginTop: "0.1rem", fontSize: "2rem" }}
            />
          </div>
          {activeViewTab === "Basic Information" &&
            renderTabContent(basicInfo, "basicInfo")}
          {activeViewTab === "Documentation" &&
            renderTabContent(iffDocs, "iffDocs")}
          {activeViewTab === "Ingredients" &&
            renderTabContent(ingredients, "ingredients")}
          {activeViewTab === "Resources" &&
            renderTabContent(resources, "resources")}
          {activeViewTab === "Model Description" &&
            renderTabContent(modelDescp, "modelDescp")}
          {activeViewTab === "Dimensions & Packaging" &&
            renderTabContent(dimensionPackg, "dimensionPackg")}
        </div>
      </div>
    </>
  );
}
