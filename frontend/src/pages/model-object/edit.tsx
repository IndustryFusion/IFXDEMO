import React, { useEffect, useRef, useState, FormEvent } from "react";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
import { Card } from "primereact/card";
import { Property, FileLoadingState, Schema } from "@/interfaces/assetTypes";
import { Dropdown } from "primereact/dropdown";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";
import { Button } from "primereact/button";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import { prefillFormWithModelObject } from "@/services/model-objects/model-objects";
import { showToast } from "@/utility/toast";
import { ModelObject } from "@/interfaces/model-objects";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import useAssetsUpdater from "@/utility/asset";
import ConfirmDialog from "@/components/model-objects/confirm-dialog";
import ProgressDialog from "@/components/model-objects/progress-dialog";
import axios from "axios";
import TemplateSidebar from "@/components/template-side-bar/template-model-object-tree";
import RenderField from '@/components/render-field/render-asset-fields';
import {getCompanyIfricId} from "@/utility/asset"
import {fetchAccessGroupId} from "@/utility/indexed-db";
import "../../styles/edit-asset.css"
import "../../styles/create-form.css"
import "../../styles/model-object.css"

const API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "";

const EditModelObject = () => {
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector((state: RootState) => state.templates.templates);
  const templateDetails = useSelector((state: RootState) => state.templates.templateDetails);
  const modelObjects = useSelector((state: RootState) => state.modelObjects.modelObjects);
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  const [templateProperties, setTemplateProperties] = useState<Record<string, any>>({});
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [focusedFields, setFocusedFields] = useState<Record<string, boolean>>({});
  const [assetCategory, setAssetCategory] = useState<string | undefined>();
  const [uploadedFileKeys, setUploadedFileKeys] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const [fileLoading, setFileLoading] = useState<FileLoadingState>({});
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const { t } = useTranslation(["button", "asset"]);
  const [modelObjectName, setModelObjectName] = useState<string>("");
  const [modelObjecType, setModelObjecType] = useState<string>("");
  const [selectedModelObject, setSelectedModelObject] = useState<ModelObject | null>(null);
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [isAssetUpdated, setAssetUpdated] = useState(false);
  const [confirmModelObjectVisible, setConfirmModelObjectVisible] = useState(false);
  const [confirmAssetUpdateVisible, setConfirmAssetUpdateVisible] = useState(false);
  const [progressVisible, setProgressVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [assetsStatus, setAssetsStatus] = useState<Array<{ name: string; status: string }>>([]);
  const { updateAssets } = useAssetsUpdater();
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
    if (templates.length > 0 && !expandedTemplateId) {
      const firstTemplateId = templates[0].id;
      setExpandedTemplateId(firstTemplateId);
    }
  }, [templates]);

  useEffect(() => {
    if (expandedTemplateId && templateDetails[atob(expandedTemplateId)]) {
      const template = templateDetails[atob(expandedTemplateId)];
      setModelObjecType(template.parsedData.$id);
      setTemplateProperties(template.parsedData.properties || {});
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(" template", "");
      setAssetCategory(assetCategoryType);
    }
  }, [expandedTemplateId, templateDetails]);

  const handleNodeClick = (nodeType: "template" | "modelObject", data: any) => {
    if (nodeType === "template") {
      const encodedTemplateId = btoa(data.id);
      setExpandedTemplateId(encodedTemplateId);
      const template = templateDetails[data.id];
      setModelObjecType(template.parsedData.$id);
      setTemplateProperties(template.parsedData.properties || {});
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(" template", "");
      setAssetCategory(assetCategoryType);
      setFormData({});
    } else {
      const nodeProperties = data.properties || {};
      const combinedData = { ...nodeProperties, ...data };
      Object.keys(nodeProperties).forEach((key) => {
        if (combinedData[key] === nodeProperties[key]) {
          delete combinedData[key];
        }
      });

      const template = data.templateData;
      const encodedTemplateId = btoa(template.id);
      setExpandedTemplateId(encodedTemplateId);
      setTemplateProperties(template.properties || {});
      setPropertyKeys(Object.keys(template.properties || {}));
      const assetCategoryType = template.title.replace(" template", "");
      setAssetCategory(assetCategoryType);

      const adjustedFormData = Object.keys(template.properties || {}).reduce((acc, key) => {
        if (combinedData.hasOwnProperty(key)) {
          acc[key] = combinedData[key];
        } else if (combinedData.properties && combinedData.properties.hasOwnProperty(key)) {
          acc[key] = combinedData.properties[key];
        }
        return acc;
      }, {} as Record<string, any>);
      prefillFormWithModelObject(combinedData, templates, setSelectedModelObject, setModelObjectName, setModelObjecType, setFormData, setExpandedTemplateId);
      setFormData(adjustedFormData);
    }
  };

  const handleTemplateChange = (e: any) => {
    const newTemplateId = e.value;
    const newTemplate = templateDetails[newTemplateId];
    const encodedTemplateId = btoa(newTemplate.parsedData.$id);

    setExpandedTemplateId(encodedTemplateId); 
    setModelObjecType(newTemplate.parsedData.$id);
    setTemplateProperties(newTemplate.parsedData.properties || {});
    setPropertyKeys(Object.keys(newTemplate.parsedData.properties || {}));
    const assetCategoryType = newTemplate.parsedData.title.replace(" template", "");
    setAssetCategory(assetCategoryType);

    const adjustedFormData = Object.keys(newTemplate.parsedData.properties || {}).reduce((acc, key) => {
      if (formData.hasOwnProperty(key)) {
        acc[key] = formData[key];
      }
      return acc;
    }, {} as Record<string, any>);

    setFormData(adjustedFormData);
  };

  const renderField = (key: string, property: Property) => {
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
  };

  const handleCancel = (event: any) => {
    event.preventDefault();
    router.push("/asset-overview");
  };

  const handleReset = (event: any) => {
    event.preventDefault();
    const newFormData = JSON.parse(JSON.stringify(formData));
    setFileUploadKey((prevKey) => prevKey + 1);
    Object.keys(templateProperties || {}).forEach((key) => {
      const property = templateProperties[key];
      if (property && typeof property === "object" && property.contentMediaType) {
        if (uploadedFileKeys.includes(key)) {
          newFormData[key] = "";
        } else {
          newFormData[key] = null;
        }
      } else {
        if (newFormData.hasOwnProperty(key)) {
          typeof newFormData[key] === "number" ? (newFormData[key] = 0) : (newFormData[key] = "");
        }
      }
    });
    setFormData(newFormData);
    showToast(toast, "success", "Success", "Form reset successfully");
  };

  const handleUpdateModelObject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmModelObjectVisible(true);
  };

  const handleConfirmModelObjectUpdate = async () => {
    setConfirmModelObjectVisible(false);
    const accessGroup = await fetchAccessGroupId()
    if(!accessGroup?.update){
      showToast(toast, "error", "Access Denied", "You don't have permission to create assets.");
      return;
    }

    const filledFormData = Object.entries(formData).reduce((acc, [key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as Record<string, any>);

    const dataToSubmit = {
      type: modelObjecType,
      properties: { ...filledFormData, asset_category: assetCategory },
    };

    try {
      const product_name = filledFormData["product_name"];
      if (!product_name) {
        showToast(toast, "error", "Error", `Product name is required`);
        return;
      }

      const url = `${process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL}/model-object/update-by-product-name/${product_name}`;

      const modelObjectResponse = await axios.patch(url, dataToSubmit, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (modelObjectResponse.status === 200) {
        showToast(toast, "success", "Success", `Model object updated successfully`);
        setAssetUpdated(true);
        dispatch(fetchModelObjects());
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data.message);
        showToast(toast, "error", "Error", `Error updating model object`);
      } else {
        console.error("Error:", error);
        showToast(toast, "error", "Error", String(error));
      }
    }
  };

  const handleUpdateAssetAndModelObject = async (event: React.MouseEvent) => {
    event.preventDefault();
    setConfirmAssetUpdateVisible(true);
  };

  const handleConfirmAssetUpdate = async () => {
    const accessGroup = await fetchAccessGroupId();
      if (!accessGroup?.update) {
        showToast(toast, "error", "Access Denied", "You don't have permission to update assets.");
        setConfirmAssetUpdateVisible(false);
        return;
      }

    setConfirmAssetUpdateVisible(false);
    setProgressVisible(true);
    setProgress(0); // Reset progress
    setAssetsStatus([]); // Reset asset status
    try {
      const product_name = formData["product_name"];
      if (!product_name) {
        showToast(toast, "error", "Error", `Product name is required`);
        setProgressVisible(false);
        return;
      }

      const decodedTemplateId = atob(expandedTemplateId || "");

      const template = templateDetails[decodedTemplateId || ""];

      const dataToSubmit = {
        type: modelObjecType,
        templateId: template?.id || "",
        title: template?.title,
        company_ifric_id:getCompanyIfricId(),
        properties: { ...formData, asset_category: assetCategory },
      };

      const url = `${process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL}/model-object/update-by-product-name/${product_name}`;

      setProgress(10);
      setAssetsStatus((prev) => [...prev, { name: "Model Object", status: "Updating" }]);

      const modelObjectResponse = await axios.patch(url, dataToSubmit, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (modelObjectResponse.status === 200) {
        setAssetsStatus((prev) =>
          prev.map((item) => (item.name === "Model Object" ? { ...item, status: "Updated" } : item))
        );
        dispatch(fetchModelObjects());
      }
      setProgress(50);
      setAssetsStatus((prev) => [...prev, { name: "Assets", status: "Updating" }]);
      const res = await updateAssets(setProgress, setAssetsStatus, formData, modelObjecType);
      setProgress(100);
      setAssetsStatus((prev) =>
        prev.map((item) => (item.name === "Assets" ? { ...item, status: "Updated" } : item))
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data.message);
        showToast(toast, "error", "Error", `Error updating model object and assets`);
      } else {
        console.error("Error:", error);
        showToast(toast, "error", "Error", String(error));
      }
      setAssetsStatus((prev) =>
        prev.map((item) => (item.status === "Updating" ? { ...item, status: "Failed" } : item))
      );
    }
    finally {
    setProgressVisible(false);
  }
  };

  const renderCard = (title: string, keys: string[]) => {
    const renderedFields = keys.map((key) => renderField(key, templateProperties[key]));
    return (
      <Card title={title} className="mb-4 mt-2">
        <div className="flex p-fluid grid shadow-lg">
          {renderedFields.length > 0 ? (
            renderedFields
          ) : (
            <div className="col-12 text-center p-4">
              <p className="text-gray-500 font-italic">No Data Found !!</p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  const eclassKeys = Object.keys(templateProperties).filter((key) => key.startsWith("eclass") && !templateProperties[key].readOnly == true);
  const iffKeys = Object.keys(templateProperties).filter((key) => !key.startsWith("eclass") && !templateProperties[key].readOnly == true);

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog
        visible={confirmModelObjectVisible}
        message="Are you sure you want to update the model object?"
        onHide={() => setConfirmModelObjectVisible(false)}
        onConfirm={handleConfirmModelObjectUpdate}
      />
      <ConfirmDialog
        visible={confirmAssetUpdateVisible}
        message="Are you sure you want to update the assets?"
        onHide={() => setConfirmAssetUpdateVisible(false)}
        onConfirm={handleConfirmAssetUpdate}
      />
      <ProgressDialog
        visible={progressVisible}
        progress={progress}
        assetsStatus={assetsStatus}
        onHide={() => setProgressVisible(false)}
      />
      <div className="flex">
        <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"} >
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className={isSidebarExpand ? "edit-container" : "  edit-container-collpase"} >
          <Navbar navHeader="Edit Model Object" />
          <div className="flex gap-1 edit-model-object">
            <TemplateSidebar templates={templates} modelObjects={modelObjects} onNodeSelect={handleNodeClick} templateName={""} />
            <div className="model-form-container">
              {selectedModelObject?.type === "https://industry-fusion.org/base/v0.1/common" && (
                <div className="p-field">
                  <label htmlFor="templateChange" className="mr-3">
                    Change Template
                  </label>
                  <Dropdown
                    id="templateChange"
                    value={expandedTemplateId}
                    options={templates.map((template) => ({
                      label: template.title,
                      value: template.id,
                    }))}
                    onChange={handleTemplateChange}
                    className="p-inputtext-lg mt-2 asset-dropdown"
                    style={{ width: "90%" }}
                    appendTo="self"
                  />
                </div>
              )}
              {propertyKeys?.length > 1 && (
                <div className="model-form-content">
                  <form onSubmit={handleUpdateModelObject}>
                    <div>
                      {renderCard("IFF", iffKeys)}
                      {renderCard("EClass", eclassKeys)}
                    </div>
                    <div className="form-btn-container mb-6 flex justify-content-end align-items-center">
                      <Button
                        label={t("button:cancel")}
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
                        label={t("button:reset")}
                        className="mr-2 reset-btn"
                        type="button"
                        onClick={handleReset}
                      />
                      <Button label={t("button:updateModelObject")} type="submit" className="border-none ml-2 mr-2" />
                      <Button label={t("button:updateAssetAndModelObject")} onClick={handleUpdateAssetAndModelObject} />
                    </div>
                  </form>
                </div>
              )}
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
      ...(await serverSideTranslations(locale, ["header", "button", "placeholder", "asset"])),
    },
  };
}

export default EditModelObject;
