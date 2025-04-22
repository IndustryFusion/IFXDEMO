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
import "../../styles/model-object.css";
import React, { useEffect, useRef, useState, FormEvent } from "react";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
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
import { handleReset, handleModelDraftSave, deleteModelDraftById, getModelDraftById, updateModelDraftById, convertToSubmissionFormat, hasFormData } from "@/utility/form-util";
import RenderField from "@/components/render-field/render-asset-fields";
import { getAccessGroup } from "@/utility/indexed-db";
import { createModelObject } from "@/utility/asset";
import SwitchElement from "@/components/render-field/custom-switch";
import ModelDraftDialog from "@/components/draft/model-draft-dialog";
import ToggleSidebarModelObject from "@/components/toggle-sidebar-model-object";
import RenderCard from "@/components/render-field/render-card";
import { fetchModelDrafts } from "@/redux/draft/modelDraftByCompanyIfricId";
const API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL || "";
import { CreateModelObjectTour } from "@/components/ui-navigation-guide/model-object-tour";
import { getSubDppAccessByIfricId } from "@/utility/auth";
import { Message } from "primereact/message";
import { capitalizeAfterSpace } from "@/utility/asset-series";
import LoadingCircle from "@/components/loading-circle";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import Image from "next/image";
import SectionOverview from "@/components/assetSeries/section-overview";
import AutoCertifyCard from "@/components/assetSeries/auto-certify-card";
import TemplateDropdown from "@/components/render-field/product-model-dropdown"
interface LanguageValue {
  value: string;
  default: boolean;
}

interface ProductName {
  [language: string]: LanguageValue;
}
const CreateModelObject = () => {
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector(
    (state: RootState) => state.templates.templates
  );
  const templateDetails = useSelector(
    (state: RootState) => state.templates.templateDetails
  );
  const modelObjects:[] = [];
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(
    null
  );
  const [templateProperties, setTemplateProperties] = useState<
    Record<string, any>
  >({});
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [focusedFields, setFocusedFields] = useState<{
    [key: string]: boolean;
  }>({});
  const [assetCategory, setAssetCategory] = useState<string>();
  const [uploadedFileKeys, setUploadedFileKeys] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const [fileLoading, setFileLoading] = useState<FileLoadingState>({});
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const { t } = useTranslation(["button", "asset", "series", "overview", "product-model"]);
  const [modelObjectName, setModelObjectName] = useState<string>("");
  const [modelObjecType, setModelObjecType] = useState<string>("");
  const [selectedModelObjectId, setSelectedModelObjectId] = useState<
    string | null
  >(null);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [draftDialog, setDraftDialog] = useState(false);
  const [draftCreated, setDraftCreated] = useState(false);
  const [submitFlag, setSubmitFlag] = useState(false);
  const [templateSelected, setTemplateSelected] = useState(false);
  const [isDraftMode, setIsDraftMode] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [showDrafts, setShowDrafts] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<any>(null);
  const [isBackNavigation, setIsBackNavigation] = useState(false);
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const [isInTemplateView, setIsInTemplateView] = useState(false);
  const [isSuccessfulSubmission, setIsSuccessfulSubmission] = useState(false);
  const segregatedFieldKeys: string[] = []; //['product_name', 'eclass:supplier_product_description', 'eclass:manufacturer_product_description','asset_serial_number','eclass_template_id','asset_status'];
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
  const [message, setMessage] = useState<{
    severity: "success" | "info" | "warn" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [allComponentStatus, setAllComponentStatus] = useState<Record<string, string>>({});
  const seriesData = useSelector(selectAssetSeries);
  const { status } = useSelector((state: RootState) => state.templates);
  const isLoading = status === 'loading';
  const [autoCertify, setAutoCertify] = useState<boolean>(false);

  useEffect(() => {

    try {
      dispatch(fetchTemplates());
      dispatch(fetchModelObjects());
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, 'error', 'Error', error.response?.data.message);
      } else {
        showToast(toast, 'error', 'Error', error.message || 'Error fetching template');
      }
    }
  }, [dispatch, router]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handleRouteChange = (url: string) => {
      if (isSuccessfulSubmission) {
        return; 
      }
      if (hasUnsavedChanges() && !isNavigating && !submitFlag) {
        router.events.emit('routeChangeError');
        setPendingNavigation(url);
        handleUnsavedChanges(url);
        throw 'routeChange aborted';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    router.events.on('routeChangeStart', handleRouteChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      router.events.off('routeChangeStart', handleRouteChange);
    };
  }, [formData, isDraftMode, draftCreated, isNavigating, submitFlag]);

  useEffect(() => {
    const handlePopState = () => {
      const hasChanges = hasUnsavedChanges();

      // In template view with draft mode on - show create dialog
      if (!showDrafts && isDraftMode && hasChanges && !isNavigating) {
        window.history.pushState(null, '', window.location.href);
        setDraftDialog(true);
        setIsBackNavigation(true);
        return;
      }

      // In draft view with draft mode off and selected draft - show update dialog
      if (showDrafts && selectedDraft && !isDraftMode && hasChanges && !isNavigating) {
        window.history.pushState(null, '', window.location.href);
        setDraftDialog(true);
        setIsBackNavigation(true);
        return;
      }

      // In draft view with draft mode on and selected draft - auto update
      if (showDrafts && selectedDraft && isDraftMode && hasChanges && !isNavigating) {
        window.history.pushState(null, '', window.location.href);
        handleDraftSave().then(() => {
          window.history.back();
        });
        return;
      }

      // Allow normal back navigation
      setIsNavigating(true);
      window.history.back();
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isDraftMode, selectedDraft, formData, showDrafts, isNavigating]);
  const hasUnsavedChanges = () => {
    if (!templateSelected && submitFlag || (templateSelected && draftCreated && !showDrafts)) return false;

    return Object.entries(formData).some(([key, value]) => {
      if (value === null || value === undefined || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && Object.keys(value).length === 0) return false;
      return true;
    });
  };
  const handleUnsavedChanges = async (destinationUrl: string) => {
    if (!showDrafts) {
      if (isDraftMode) {
        // If draft mode is on, show create draft dialog
        setDraftDialog(true);
        setPendingNavigation(destinationUrl);
      } else if (hasUnsavedChanges()) {
        // If draft mode is off but has changes, proceed with navigation
        await proceedWithNavigation(destinationUrl);
      } else {
        proceedWithNavigation(destinationUrl);
      }
    } else if (showDrafts && selectedDraft) {
      if (isDraftMode) {
        // Auto update if draft mode is on
        await handleDraftSave();
        proceedWithNavigation(destinationUrl);
      } else if (hasUnsavedChanges()) {
        // Show dialog if draft mode is off
        setDraftDialog(true);
        setPendingNavigation(destinationUrl);
      } else {
        proceedWithNavigation(destinationUrl);
      }
    } else {
      proceedWithNavigation(destinationUrl);
    }
  };

  const proceedWithNavigation = (url: string) => {
    setIsNavigating(true);
    router.push(url).then(() => {
      setIsNavigating(false);
      setPendingNavigation(null);
    });
  }
  const handleDraftDialogClose = () => {
    setDraftDialog(false);

    if (isBackNavigation) {
      setIsBackNavigation(false);
      window.history.back();
    } else if (pendingNavigation) {
      proceedWithNavigation(pendingNavigation);
    }
    setPendingNavigation(null);
  };

  const handleDraftSave = async () => {
    try {
      if (!showDrafts) {

        await handleModelDraftSave(API_URL, toast, setDraftDialog, formData, setDraftCreated, modelObjecType
        );
        dispatch(fetchModelDrafts({ toast }));
      } else if (selectedDraft) {
        try {
          // Updating existing draft in draft view
          await updateModelDraftById(selectedDraft._id, {
            ...selectedDraft,
            properties: formData,
            created_at: new Date().toISOString()
          });
          dispatch(fetchModelDrafts({ toast }));
          if (isDraftMode) {
            // Auto update in draft mode
            showToast(toast, "success", "Success", "Draft updated automatically");
          }
          else {
            // Manual update with dialog
            showToast(toast, "success", "Success", "Draft updated successfully");
          }
        } catch (error) {
          if (axios.isAxiosError(error) && error.response) {
            showToast(toast, "error", "Error", error.response.data.message);
          } else {
            showToast(toast, "error", "Error", "An unexpected error occurred");
          }
        }
      }

      setDraftDialog(false);

      if (pendingNavigation) {
        proceedWithNavigation(pendingNavigation);
      }
    } catch (err) {
      showToast(toast, "error", "Error", "Failed to save draft");
    }
  };

const sectionRefs = useRef<Record<string, React.RefObject<HTMLDivElement>>>({});

const handleSectionScroll = (section: string, offset = 16) => {
  const ref = sectionRefs.current[section];
  const container = document.querySelector('.model-form-container');
  
  if (ref?.current && container) {
    const elementPosition = ref.current.offsetTop;
    container.scrollTo({
      top: elementPosition - offset,
      behavior: 'smooth',
    });
  }
};

  const renderCardSection = (title: string, keys: string[], index: number) => {
    if (!sectionRefs.current[title.toLowerCase().replace(/\s+/g, '_')]) {
      sectionRefs.current[title.toLowerCase().replace(/\s+/g, '_')] = React.createRef<HTMLDivElement>();
    }
    const filteredKeys = keys.filter(key => {
      const property = schema?.properties[key];
      return !(
        property?.type === 'object' &&
        property?.contentMediaType?.startsWith('image/') &&
        (key === 'product_image' || key === 'product_icon')
      );
    });

    return filteredKeys.length > 0 ? (
      <RenderCard
        title={title}
        keys={filteredKeys}
        schema={schema}
        formData={formData}
        setFormData={setFormData}
        focusedFields={focusedFields}
        setFocusedFields={setFocusedFields}
        fileUploadKey={fileUploadKey}
        setFileLoading={setFileLoading}
        fileLoading={fileLoading}
        API_URL={API_URL}
        toast={toast}
        assetCategory={assetCategory}
        defaultExpanded={true}
        setAllComponentStatus={setAllComponentStatus}
        sectionRef={sectionRefs.current[title.toLowerCase().replace(/\s+/g, '_')]}
      />
    ) : null;
  };

  const handleDraftDelete = async (draftId: string) => {
    if (!draftId) {
      return;
    }

    try {
      await deleteModelDraftById(draftId, toast);
      setDraftName('');
      showToast(toast, "success", "Draft deleted successfully", "");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete draft");
      }
    }
  };

  const handleDraftSelect = async (draftId: string) => {
    try {
      const draftData = await getModelDraftById(draftId);
      const matchingTemplateId = Object.keys(templateDetails).find((templateId) => templateDetails[templateId]?.parsedData?.$id === draftData.type);
      if (!matchingTemplateId) {
        showToast(toast, "error", "Template Mismatch", "The draft's type does not match any available templates.");
        return;
      }
      const matchedTemplate = templateDetails[matchingTemplateId];
      setFormData(draftData.properties);
      setModelObjecType(draftData.type);
      setAssetCategory(draftData.type);
      setIsDraftMode(true);
      setDraftName(draftData.draft_name);
      setSelectedDraft(draftData);
      setExpandedTemplateId(matchingTemplateId);
      setTemplateProperties(matchedTemplate.parsedData.properties || {});
      setSchema(matchedTemplate.parsedData || {});
      setPropertyKeys(Object.keys(matchedTemplate.parsedData.properties || {}));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Fetch Model Draft");
      }
    }
  };

  const handleDraftCancel = () => {
    setDraftDialog(false);
    if (pendingNavigation) {
      proceedWithNavigation(pendingNavigation);
    }
  };
  const handleSidebarToggle = (showDraftsValue: boolean) => {
    setShowDrafts(showDraftsValue);

    if (showDraftsValue) {
      // Switching to drafts view
      setFormData({});
      setSelectedTemplate(null);
      setIsDraftMode(true);  // Draft mode should be true in drafts view
      setDraftDialog(false);
    } else {
      // Switching to template view
      setSelectedDraft(null);
      setDraftName('');
      setIsDraftMode(false);  // Start with draft mode off in template view
      setDraftDialog(false);

      if (selectedTemplate) {
        handleNodeSelect("template", selectedTemplate);
      }
    }

    setTemplateSelected(false);
    setDraftCreated(false);
    setFileUploadKey((prev) => prev + 1);
    setFileLoading({});
  };
  const renderSwitchElement = () => (
    <div className="product_switch_group">
      <SwitchElement
        checked={isDraftMode}
        onChange={(e) => {
          setIsDraftMode(e.value);
        }}
      />
      <div>{t("overview:drafts")}</div>
    </div>
  );

  useEffect(() => {
    if (templates.length > 0) {
      const firstTemplateId: any = Object.keys(templates)[0];
      setExpandedTemplateId(firstTemplateId);
      const firstTemplate: any = templates[firstTemplateId];

    }
  }, [templates]);

  useEffect(() => {
    if (expandedTemplateId && templateDetails[expandedTemplateId]) {
      const template = templateDetails[expandedTemplateId];
      setModelObjecType(template.parsedData.$id);
      setTemplateProperties(template.parsedData.properties || {});
      setSchema(template.parsedData || {});
      setPropertyKeys(Object.keys(template.parsedData.properties || {}));
      const assetCategoryType = template.parsedData.title.replace(
        " template",
        ""
      );
      setAssetCategory(assetCategoryType);
    }
  }, [expandedTemplateId, templateDetails]);

  const getImageFields = () => {
    const imageFields = Object.keys(templateProperties).filter(key =>
      templateProperties[key]?.type === 'object' &&
      templateProperties[key]?.contentMediaType?.startsWith('image/') &&
      templateProperties[key]?.model === true &&
      (
        key == 'product_image' ||
        key == 'product_icon')
    );
    return imageFields;
  };

  const handleCreateDraft = async () => {
    try {
      if (!hasFormData(formData)) {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Please add some data before creating a draft' });
        return;
      }

      await handleModelDraftSave(
        API_URL,
        toast,
        setDraftDialog,
        formData,
        setDraftCreated,
        modelObjecType
      );
      showToast(toast, "success", "Success", "Draft created successfully");
      dispatch(fetchModelDrafts({ toast })); // Refresh drafts
      router.push("/asset-overview");
    } catch (error) {
      showToast(toast, "error", "Error", "Failed to create draft");
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (!draftId) {
      return;
    }
    try {
      await deleteModelDraftById(draftId, toast);
      setDraftName('');
      setSelectedDraft(null);
      showToast(toast, "success", "Draft deleted successfully", "");
      dispatch(fetchModelDrafts({ toast }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete draft");
      }
    }
  };

  const getDefaultProductName = (productName: ProductName | string): string => {
    if (typeof productName === 'string') return productName;

    if (productName && typeof productName === 'object') {
      for (const lang in productName) {
        if (productName[lang].default === true) {
          return productName[lang].value;
        }
      }
    }

    return '';
  };
  const handleNodeSelect = (nodeType: "template" | "modelObject", data: any, templateData?: any) => {
    setIsDraftMode(true)
    if (nodeType === "template") {
      setSelectedTemplate(data);
      setExpandedTemplateId(data._id || data.id);
      const template = templateDetails[data._id || data.id];
      if (template && template.parsedData) {
        setModelObjecType(template.parsedData.$id);
        setTemplateProperties(template.parsedData.properties || {});
        console.log("template properties", template.parsedData.properties)
        setSchema(template.parsedData || {});
        setPropertyKeys(Object.keys(template.parsedData.properties || {}));
        const assetCategoryType = template.parsedData.title.replace(
          " template",
          ""
        );
        setSelectedDraft(null);
        setSelectedModelObjectId(null);
        setAssetCategory(assetCategoryType);
      }
      setFormData({});
      setTemplateSelected(true);

    } 
    
  };
  const handleDraftNameChange = async (newName: string) => {
    if (selectedDraft && newName !== draftName) {
      const updatedData = {
        ...selectedDraft,
        draft_name: newName,
      };
      try {
        const res = await updateModelDraftById(selectedDraft._id, updatedData);
        setDraftName(newName);
        showToast(toast, "success", "Success", "Draft name updated");
        dispatch(fetchModelDrafts({ toast }));
      } catch (error) {
        console.error("Failed to update draft name:", error);
      }
    }
  };

  const handleCancel = (event: any) => {
    event.preventDefault();
    router.push("/asset-overview");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitFlag(true);

    const accessGroupData = await getAccessGroup();
    if (!accessGroupData?.access_group?.create) {
      showToast(
        toast,
        "error",
        "Access Denied",
        "You don't have permission to create assets."
      );
      return;
    }

    const product_name = getDefaultProductName(formData.product_name);

    if (!accessGroupData?.company_ifric_id) {
      showToast(
        toast,
        "error",
        "Error",
        "Company IFRIC ID is missing. Please log in again."
      );
      return;
    }

    if (!product_name) {
      showToast(toast, "error", "Error", "Product name is missing.");
      return;
    }

    // Preprocess formData to move translations into the main fields
    const processedFormData = Object.entries(formData).reduce(
      (acc, [key, value]) => {
        if (key.endsWith("_translations") && typeof value === "object") {
          const baseKey = key.replace("_translations", "");
          acc[baseKey] = value; // Add translations directly
        } else if (!key.endsWith("_translations")) {
          acc[key] = value; // Add other fields as-is
        }
        return acc;
      },
      {} as Record<string, any>
    );

    // check for formData changes for asset status
    let asset_status = 'incomplete';
    if(allComponentStatus) {
      const values = Object.values(allComponentStatus).includes('inComplete');
      if(!values && formData.product_image) {
        asset_status = 'complete'
      }
    }

    const dataToSubmit = {
      type: modelObjecType,
      product_name: product_name.trim(),
      company_id: accessGroupData?.company_ifric_id,
      asset_count: 10, //not dynamic
      properties: {
        ...processedFormData,
        asset_category: assetCategory,
        asset_status
      },
      archived: false, //not dynamic
      auto_cert: autoCertify,
      pdt_flag: false, //not dynamic
      pdt_count: 10, //not dynamic
      user_email: accessGroupData?.user_email,
      import_mode: "MO",
      crud_mode: "CREATE",
    };

    try {
      setIsSubmitting(true);
      const modelObjectResponse = await createModelObject(dataToSubmit, toast);
      if (modelObjectResponse) {
        // add newly created model object in redux
        const updatedData = [
          {
            "modelObject": {
              "_id": modelObjectResponse.modelObject._id,
              "type": modelObjectResponse.modelObject.type,
              "product_name": modelObjectResponse.modelObject.product_name,
              "company_id": modelObjectResponse.modelObject.company_id,
              "properties": modelObjectResponse.modelObject.properties
            },
            "product_name": modelObjectResponse.modelObject.product_name,
            "asset_manufacturer_name": modelObjectResponse.modelObject.properties.asset_manufacturer_name ? modelObjectResponse.modelObject.properties.asset_manufacturer_name : '',
            "product_image": modelObjectResponse.modelObject.properties.product_image ? modelObjectResponse.modelObject.properties.product_image : null,
            "total_assets": 0,
            "total_digital_twin": 0
          },
          ...seriesData,
        ]
        dispatch(updateAssetSeries(updatedData));
        setIsSubmitting(false);
        setIsSuccessfulSubmission(true);
        setTimeout(() => {
           router.push(`/asset-series-details/${encodeURIComponent(product_name.trim())}`);
        },700);
      }
    } catch (error) {
      setIsSubmitting(false);
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", String(error));
      }
    } finally {
      setSubmitFlag(false);
    }
  };


  const handleCreateNewDraft = () => {
    setDraftDialog(true);
    setFormData({});
    setDraftName('');
    setSelectedDraft(null);
  };



  const iffKeys = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "identification" && templateProperties[key].model === true && !templateProperties[key].readOnly && !key.includes("asset_serial_number") && !segregatedFieldKeys.includes(key));

  const modelDescriptionFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "model" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const ingredientFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "content" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const resourceFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "resource" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const packagingFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "packaging" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const parameterFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "parameter" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const instructionFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "instruction" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  //const documentation =  Object.keys(templateProperties).filter( (key) => templateProperties[key].segment === "documentation" &&templateProperties[key].model === true &&!templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));
  //add new sections

  const compAndCert = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "Compliance&Certification" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const componentFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "component" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  const realtimeFields = Object.keys(templateProperties).filter((key) => templateProperties[key].segment === "realtime" && templateProperties[key].model === true && !templateProperties[key].readOnly && !segregatedFieldKeys.includes(key));

  return (
    <>
      <Toast ref={toast} />
      <div className="flex">
        <Sidebar />
        <div className="main_content_wrapper">
          <div className="navbar_wrapper">
            <Navbar navHeader={t("overview:create_model")} />
          </div>
            {!isLoading ? (
              <CreateModelObjectTour></CreateModelObjectTour>
            ) : null}
          <div className="flex model-create-container">
            {/* Template Sidebar */}
                <ToggleSidebarModelObject
                  showDrafts={showDrafts}
                  setShowDrafts={handleSidebarToggle}
                  templates={templates}
                  modelObjects={modelObjects}
                  onNodeSelect={handleNodeSelect}
                  onDraftSelect={handleDraftSelect}
                  onDraftDelete={handleDraftDelete}
                  onCreateNewDraft={handleCreateNewDraft}
                  selectedDraftName={selectedDraft?.draft_name}
                />
             
            {/* Main Form Container */}
            <div className="model-form-container">
            
           
                <div className="model-form-content">
                  {message && isSubmitDisabled && (
                      <Message
                        severity={message.severity}
                        text={message.text}
                        className="global-message mt-4 mx-4"
                      />
                    )}
                  <div className="form-header-wrapper">
                    <h5 className="template-heading">
                      { capitalizeAfterSpace(assetCategory)}
                    </h5>
                    <div className="product_actions_wrapper">
                      <Button className="global-button is-grey" disabled={!(propertyKeys?.length > 1)}>
                        <Image src="/button_icons/preview_icon.svg" width={18} height={18} alt="Preview icon" />
                        <div>Preview</div>
                        </Button>
                      <Button className="global-button is-grey" onClick={(e) =>
                          handleReset(
                            e,
                            formData,
                            setFormData,
                            schema,
                            uploadedFileKeys,
                            setFileUploadKey,
                            toast
                          )
                        } disabled={!(propertyKeys?.length > 1)}>
                      <Image src="/button_icons/clear_template_icon.svg" width={18} height={18} alt="Preview icon" />
                        <div>{t("asset:clear_template")}</div>
                        </Button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>
                    {isSubmitting ? (
                    <div  style={{height:"50vh" ,marginTop:"8%", flexGrow: "1"}}><LoadingCircle /> </div> ) : (
                    <div className="custom-form-layout-model">
                      {/* Left Side - Image Fields */}
                      <div className="product_main_image_wrapper">
                      <div className="product_sticky_image_panel">
                      {getImageFields().length > 0 && (
                        <div className="custom-images-sidebar-model-edit">
                          {getImageFields().map((key) => (
                            <div key={key} className="custom-image-container">
                              <RenderField
                                fieldKey={key}
                                property={templateProperties[key]}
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
                              </div>
                          ))}
                        </div>
                      )}
                      <AutoCertifyCard nodeSelected={propertyKeys?.length > 1} format="model" imgUrl={formData.product_image} toast={toast} API_URL={API_URL} checked={autoCertify} setChecked={() => setAutoCertify(!autoCertify)}/>
                      </div>
                      </div>
                      
                      {/* Right Side - Form Fields */}
                      <div className={`custom-cards-container ${!getImageFields().length ? 'full' : ''}`}>
                       
                        <TemplateDropdown
                          templates={templates}
                          modelObjects={modelObjects}
                          onNodeSelect={handleNodeSelect}
                          templateName=""
                          disableTemplateSelection={false}
                          onDraftSelect={handleDraftSelect}
                          source="fromProductModelPage"
                        />
                    
                        {propertyKeys?.length > 1  ? (
                          <>
                            {renderCardSection(t("overview:basic_info"), iffKeys, 0)}
                            {renderCardSection(t("overview:model_info"), modelDescriptionFields, 1)}
                            {renderCardSection(t("overview:compliance_info"), compAndCert, 8)}
                            {renderCardSection(t("overview:operational_info"), parameterFields, 3)}
                            {renderCardSection(t("overview:ingredients_info"), ingredientFields, 4)}
                            {renderCardSection(t("overview:resource_info"), resourceFields, 5)}
                            {renderCardSection(t("overview:packaging_info"), packagingFields, 6)}
                            {renderCardSection(t("overview:instructions_info"), instructionFields, 7)}
                            {renderCardSection(t("overview:components"), componentFields, 7)}
                            {renderCardSection(t("overview:realtime"), realtimeFields, 7)}
                          </>
                          ) : null
                        }
                          
                      </div>
                      {/* Section Overview */}
                          <div className="product_section_overview_track">
                            <div className="product_section_overview_sticky">
                              <div className="product_section_overview">
                                <SectionOverview nodeSelected={propertyKeys?.length > 1} config={allComponentStatus} handleSectionScroll={handleSectionScroll} />
                              </div>
                            </div>
                          </div>
                    </div>
                    )}
                    {/* Form Buttons */}
                    <div className="form-btn-container mb-6 flex justify-content-end align-items-center sticky_button_wrapper" style={{ borderTop: '1px solid #f3f3f5' }}>
                      <Button className="global-button is-grey" type="button" onClick={() => handleCreateDraft()} disabled={!(propertyKeys?.length > 1)}>
                      <Image src="/button_icons/paint_brush.svg" width={18} height={18} alt="Preview icon" />
                        <div>{t("asset:save_close_draft")}</div>
                        </Button>
                      <Button
                        className="global-button is-red"
                        type="button"
                        onClick={handleCancel}
                      ><Image src="/button_icons/close_icon_white.svg" width={18} height={18} alt="Preview icon" /><div>{t("button:cancel")}</div></Button>
                      <Button
                        type="submit"
                        className="global-button is-blue"
                        disabled={isSubmitDisabled || !(propertyKeys?.length > 1)}
                      ><Image src="/button_icons/save_icon.svg" width={18} height={18} alt="Preview icon" /><div>{t("asset:create_product_model")}</div></Button>
                    </div>
                  </form>
                </div>
              {/* ) : (
                // <div className="mt-4 mx-4"><SelectModelMessage t={t}/></div>
                null
              )} */}
            </div>
          </div>
        </div>
        {(
          (!showDrafts && isDraftMode && draftDialog && !draftCreated && !isSuccessfulSubmission) ||
          (showDrafts && selectedDraft && isDraftMode && draftDialog && hasUnsavedChanges() && !isSuccessfulSubmission) || (showDrafts && selectedDraft && !isDraftMode && !isSuccessfulSubmission)
        ) ? (
          <ModelDraftDialog
            draftDialog={draftDialog}
            setDraftDialog={setDraftDialog}
            formValues={formData}
            setDraftCreated={setDraftCreated}
            currentTemplateType={modelObjecType}
            onSave={handleDraftSave}
            onCancel={handleDraftCancel}
            isTemplateMode={!showDrafts}
          />
        ) : null}
      </div>
    </>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "button",
        "placeholder",
        "asset",
        "navigation",
        "settings",
        "series",
        "overview",
        "product-model","ui-guide-custom-tooltip"
      ])),
    },
  };
}

export default CreateModelObject;
