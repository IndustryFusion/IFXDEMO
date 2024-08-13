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

import axios from "axios";
import "../../styles/model-object.css"
import { useEffect, useRef, useState, FormEvent } from "react";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { Card } from "primereact/card";
import { Property, FileLoadingState, Schema } from "@/interfaces/assetTypes";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { Button } from "primereact/button";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import { showToast } from "@/utility/toast";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import TemplateSidebar from "@/components/template-side-bar/template-model-object-tree";
import { handleReset } from "@/utility/form-util";
import RenderField from '@/components/render-field/render-asset-fields';
import { fetchAccessGroupId} from "@/utility/indexed-db";
import "../../styles/create-form.css"
const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "";

const CreateModelObject = () => {
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector((state: RootState) => state.templates.templates);
  const templateDetails = useSelector((state: RootState) => state.templates.templateDetails);
  const modelObjects = useSelector((state: RootState) => state.modelObjects.modelObjects);
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  const [templateProperties, setTemplateProperties] = useState<Record<string, any>>({});
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [focusedFields, setFocusedFields] = useState<{ [key: string]: boolean }>({});
  const [assetCategory, setAssetCategory] = useState<string>();
  const [uploadedFileKeys, setUploadedFileKeys] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const [fileLoading, setFileLoading] = useState<FileLoadingState>({});
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const { t } = useTranslation(['button', 'asset']);
  const [modelObjectName, setModelObjectName] = useState<string>("");
  const [modelObjecType, setModelObjecType] = useState<string>("");
  const [selectedModelObjectId, setSelectedModelObjectId] = useState<string | null>(null);
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [schema, setSchema] = useState<Schema | null>(null);

  useEffect(() => {
    if (Cookies.get("login_flag") === "false") {
      router.push("/login");
    } else {
      dispatch(fetchTemplates());
      dispatch(fetchModelObjects());
    }
  }, [dispatch, router]);

  useEffect(() => {
    if (templates.length > 0) {
      const firstTemplateId:any = Object.keys(templates)[0];
      setExpandedTemplateId(firstTemplateId);
      const firstTemplate:any = templates[firstTemplateId];
      handleNodeSelect("template", firstTemplate);
    }
  }, [templates]);

  useEffect(() => {
    if (expandedTemplateId && templateDetails[expandedTemplateId]) {
      const template = templateDetails[expandedTemplateId];
      setModelObjecType(template.parsedData.$id);
      setTemplateProperties(template.parsedData.properties || {});
      setSchema(template.parsedData || {})
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(" template", "");
      setAssetCategory(assetCategoryType);
    }
  }, [expandedTemplateId, templateDetails]);

const handleNodeSelect = (nodeType: "template" | "modelObject", data: any, templateData?: any) => {
  if (nodeType === "template") {
    setSelectedTemplate(data);
    setExpandedTemplateId(data._id || data.id);
    const template = templateDetails[data._id || data.id];
    if (template && template.parsedData) {
      setModelObjecType(template.parsedData.$id);
      setTemplateProperties(template.parsedData.properties || {});
      setSchema(template.parsedData || {})
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(" template", "");
      setAssetCategory(assetCategoryType);
    }
    setFormData({});
  } else if (nodeType === "modelObject") {
    setSelectedModelObjectId(data._id);
    const modelObject = data;
    setModelObjecType(modelObject.type);
    
    // Handle product_name if it's outside properties
    const productName = modelObject.properties?.product_name || modelObject.product_name || "";
    setModelObjectName(productName);
    
    // Prefill the form with model object data
    const newFormData = { ...modelObject.properties };
    if (productName && !newFormData.product_name) {
      newFormData.product_name = productName;
    }
    
    // Map specific fields
    if (newFormData.weight) newFormData.weigth = newFormData.weight; // Handle potential typo
    if (newFormData.asset_communication_protocol) {
      newFormData.asset_communication_protocol = [newFormData.asset_communication_protocol];
    }
    
    // Handle eclass fields
    Object.keys(newFormData).forEach(key => {
      if (key.startsWith('eclass:')) {
        const eclassKey = key.replace('eclass:', '');
        newFormData[eclassKey] = newFormData[key];
        delete newFormData[key];
      }
    });

    setFormData(newFormData);

    const templateId = Object.keys(templateDetails).find(id =>
      templateDetails[id].parsedData.$id === modelObject.type
    );
    if (templateId) {
      setExpandedTemplateId(templateId);
      const template = templateDetails[templateId];
      setTemplateProperties(template.parsedData.properties || {});
      setSchema(template.parsedData || {})
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(" template", "");
      setAssetCategory(assetCategoryType);
    }
  }
};
  const renderField = (key: string, property: Property) => {
    const fieldClass = "col-4";
    const value = formData ? formData[key] : "";

    if (key.includes('has') || key.includes('iffr') || property?.title === "Asset Status" || property?.model === false) {
      return;
    } else if (property?.model) {
      return (
        <RenderField
          key={key}
          fieldKey={key}
          property={property}
          formData={formData}
          setFormData={setFormData}
          focusedFields={focusedFields}
          setFocusedFields={setFocusedFields}
          fileUploadKey={fileUploadKey}
          setFileLoading={setFileLoading}
          fileLoading={fileLoading}
          API_URL={API_URL}
          toast={toast}
          schema={schema}
          assetCategory={assetCategory}
        />
      );
    }
  };
  const handleCancel = (event: any) => {
    event.preventDefault();
    router.push("/asset-overview");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const accessGroup = await fetchAccessGroupId()
    if(!accessGroup?.create){
      showToast(toast, "error", "Access Denied", "You don't have permission to create assets.");
      return;
    }
    
    const company_id = localStorage.getItem("company_ifric_id");
    const product_name = formData.product_name;

    if (!company_id) {
      showToast(toast, "error", "Error", "Company ID is missing. Please log in again.");
      return;
    }

    if (!product_name) {
      showToast(toast, "error", "Error", "Product name is missing.");
      return;
    }
    const dataToSubmit = {
      type: modelObjecType,
      company_id: company_id,
      product_name: product_name,
      properties: { ...formData, asset_category: assetCategory }
    };
    try {
      const url = `${process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL}/model-object`;
      const modelObjectResponse = await axios.post(url, dataToSubmit, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (modelObjectResponse.status === 201 || modelObjectResponse.status === 200) {
        showToast(toast, "success", "Success", `Model object created successfully`);
        dispatch(fetchModelObjects());
      }
      setTimeout(() => {
        router.push("/asset-overview");
      }, 1000);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data.message);
        showToast(toast, "error", "Error", `Error creating model object`);
      } else {
        console.error("Error:", error);
        showToast(toast, "error", "Error", String(error));
      }
    }
  };

  const renderCard = (title: string, keys: string[]) => {
    return (
      <Card title={title} className="mb-4 mt-2">
        <div className="flex p-fluid grid shadow-lg">
          {keys.map((key) => renderField(key, templateProperties[key]))}
        </div>
      </Card>
    );
  };
  const eclassKeys = Object.keys(templateProperties).filter((key) => key.startsWith("eclass") && !templateProperties[key].readOnly == true);
  const iffKeys = Object.keys(templateProperties).filter((key) => !key.startsWith("eclass") && !templateProperties[key].readOnly == true);

  return (
    <>
      <Toast ref={toast} />
      <div className="flex"  >
        <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}>
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className={isSidebarExpand ? "create-container" : " create-container-collapse"}>
          <Navbar navHeader="Create Model Object" />
          <div className="flex gap-1  model-create-container ">
            <div className="template-container">
              <h2 className="mt-2 ml-4 mb-5">Templates</h2>
              <TemplateSidebar
                templates={templates}
                modelObjects={modelObjects}
                onNodeSelect={handleNodeSelect}
                templateName={""}              
              />
            </div>
            <div className="model-form-container">
              {propertyKeys?.length > 1 &&
                <div className="model-form-content">
                  <form onSubmit={handleSubmit}>
                    <div>
                      {renderCard("IFF", iffKeys)}
                      {renderCard("EClass", eclassKeys)}
                    </div>
                    <div className="form-btn-container mb-6 flex justify-content-end align-items-center">
                      <Button
                        label={t('button:cancel')}
                        severity="danger"
                        outlined
                        className="mr-2"
                        type="button"
                        onClick={handleCancel}
                      />
                      <Button
                        severity="secondary"
                        text
                        raised
                        label={t('button:reset')}
                        className="mr-2 reset-btn"
                        type="button"
                        onClick={(e) => handleReset(e, formData, setFormData, schema, uploadedFileKeys, setFileUploadKey, toast)}
                      />
                      <Button
                        label={t('button:submit')}
                        type="submit"
                        className="border-none ml-2 mr-2"
                      />
                    </div>
                  </form>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        'header',
        'button',
        'placeholder',
        'asset'
      ])),
    },
  };
}

export default CreateModelObject;