// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//  http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//
import React, { useState, useEffect, useRef } from "react";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import { BlockUI } from "primereact/blockui";
import { useDispatch, useSelector } from "react-redux";
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import { handleSubmit, handleReset, handleAssetDraftSave, updateDraftById, deleteDraftById, fetchDraftById, getNonModelProperties, getModelProperties } from "@/utility/form-util";
import * as dotenv from "dotenv";
import { FileLoadingState, Schema } from "@/interfaces/assetTypes";
import "@/styles/create-form.css";
import RenderCard from "@/components/render-field/render-card";
import SwitchElement from "@/components/render-field/custom-switch";
import DraftDialog from "@/components/draft/draft-dialog";
import ToggleSidebar from '@/components/toggle-side-bar-asset';
import axios from "axios";
import { modelObjectDataForTranslation } from "@/utility/asset"
import { hasFormData } from "@/utility/form-util";
import { fetchDrafts } from "@/redux/draft/assetDraftByCompanyIfricId";
import { CreateAssetTour } from "@/components/ui-navigation-guide/create-asset-tour";
import { Message } from "primereact/message";
import { getAccessGroup } from "@/utility/indexed-db";
import LoadingCircle from "@/components/loading-circle";
import { capitalizeAfterSpace } from "@/utility/asset-series";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import SectionOverview from "@/components/assetSeries/section-overview";
import Image from "next/image";
import AutoCertifyCard from "@/components/assetSeries/auto-certify-card";
import ProductModelCard from "@/components/assetSeries/product-model-card";
import TemplateDropdown from "@/components/render-field/product-model-dropdown";
dotenv.config();

const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || "";
interface Draft {
  _id: string;
  draft_type: string;
  type: string;
  draft_name: string;
  company_ifric_id: string;
  created_at: string;
  properties: Record<string, any>;
}

const CreateAssetForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const seriesData = useSelector(selectAssetSeries);
  const templates = useSelector(
    (state: RootState) => state.templates.templates
  );
  const modelObjects = useSelector(
    (state: RootState) => state.modelObjects.modelObjects
  );
  const [schema, setSchema] = useState<Schema | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const router = useRouter();
  const [focusedFields, setFocusedFields] = useState<{
    [key: string]: boolean;
  }>({});
  const [filterOptions, setFilterOptions] = useState<any[]>([]);
  const [uploadedFileKeys, setUploadedFileKeys] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const [fileLoading, setFileLoading] = useState<FileLoadingState>({});
  const toast = useRef<Toast>(null);
  const [assetCategory, setAssetCategory] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [currentTemplateID, setCurrentTemplateID] = useState<string | null>(
    null
  );
  const [currentTemplateType, setCurrentTemplateType] = useState<string | null>(
    null
  );
  const [validateAsset, setValidateAsset] = useState({
    product_name: false,
    asset_manufacturer_name: false,
    asset_serial_number: false,
  });
  const { t } = useTranslation(["button", "asset", "overview", "edit"]);
  const [selectedNode, setSelectedNode] = useState<{
    type: "template" | "modelObject";
    data: any;
  } | null>(null);
  const [isDraftMode, setIsDraftMode] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const [draftDialog, setDraftDialog] = useState(false);
  const [draftCreated, setDraftCreated] = useState(false);
  const [submitFlag, setSubmitFlag] = useState(false);
  const [templateSelected, setTemplateSelected] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null);
  const [draftName, setDraftName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [companyId, setCompanyId] = useState<string>('');
  const [showDrafts, setShowDrafts] = useState(false);
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const [checked, setChecked] = useState<boolean>(false);
  const segregatedFieldKeys: String[] = [];//['product_name', 'eclass:supplier_product_description', 'eclass:manufacturer_product_description','asset_serial_number','eclass_template_id','asset_status','asset_status'];
  const [message, setMessage] = useState<{
    severity: "success" | "info" | "warn" | "error";
    text: string;
  } | null>(null);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
  const [isModelZero, setIsModelZero] = useState(false);
  const [isCompanyCertified, setIsCompanyCertified] = useState(false);
  const [isProductCertCountZero, setIsProductCertCountZero] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [allComponentStatus, setAllComponentStatus] = useState<Record<string, string>>({});
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const { status } = useSelector((state: RootState) => state.templates);
  const isLoading = status === 'loading';

  useEffect(() => {
    try {
      // const checkSubDppAccess = async () => {
      //   const data = await getAccessGroup();
      //   if (data) {
      //     const company_ifric_id = data.company_ifric_id
      //     const result = await getSubDppAccessByIfricId(company_ifric_id);
      //     if (result && result.data.asset_series_base_remaining == 0) {
      //       setIsModelZero(true);
      //       setIsSubmitDisabled(true);
      //       setMessage({ severity: "warn", text:  t("asset:productLimitWarn")});
      //     }
      //     if(result && result.data.product_cert_base_remaining <= 0 && (result.data.product_cert_addon_limit > 0 && result.data.product_cert_addon_remaining <= 0)) {
      //       setIsProductCertCountZero(true);
      //     }
          
      //     if (result && result.data.company_cert_valid_till === null) {
      //       setIsCompanyCertified(false);
      //     }
      //     else if (result) {
      //       const companyCertTillDate = new Date(result.data.company_cert_valid_till);
      //       const today = new Date();

      //       if (companyCertTillDate >= today) {
      //         setIsCompanyCertified(true);
      //       } else {
      //         setIsCompanyCertified(false);
      //       }
      //     }
      //   };
      // };

      // checkSubDppAccess();
    }
    catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response.data.message,
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.message || "Failed to fetch subscription access",
          life: 3000,
        });
      }
    }

    try {
      dispatch(fetchTemplates());
      dispatch(fetchModelObjects());
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response.data.message,
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.message || "Failed to fetch templates",
          life: 3000,
        });
      }
    }
  }, [dispatch]);

  useEffect(() => {
    if (templates.length > 0 && !selectedNode) {
      const firstTemplate = templates[0];
      setCurrentTemplateID(firstTemplate.parsedData.$id);
      setTemplateData(firstTemplate);
      // setSelectedNode({ type: "template", data: firstTemplate });
      if (router.isReady && templates.length > 0 && modelObjects.length > 0) {
        const { type, product_name } = router.query;
        handlePreselection(type as string, product_name as string, templates, modelObjects);
      }
    }

  }, [templates]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handleRouteChange = (url: string) => {
      if ((hasUnsavedChanges() && !isNavigating && !submitFlag)) {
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
      // Case 1: Draft mode with selected draft and changes
      const hasDraftChanges = isDraftMode && selectedDraft && formData && Object.keys(formData).length > 3;

      // Case 2: Template sidebar with changes but draft mode off
      const hasTemplateChanges = !showDrafts && !isDraftMode && hasUnsavedChanges();

      // If in draft mode with changes - show dialog
      if (hasDraftChanges && !isNavigating) {
        window.history.pushState(null, '', window.location.href);
        setDraftDialog(true);
        setPendingNavigation(window.location.href);
        return;
      }

      // If in template sidebar with draft mode off - navigate back directly
      if (hasTemplateChanges && !isDraftMode && !showDrafts && !isNavigating) {
        setIsNavigating(true);
        window.history.back();
        setTimeout(() => {
          setIsNavigating(false);
        }, 100);
        return;
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isDraftMode, selectedDraft, formData, showDrafts, isNavigating]);

  useEffect(() => {
    if (isNavigatingBack) {
      setIsNavigatingBack(false);
    }
  }, [isNavigatingBack]);

  const hasUnsavedChanges = () => {
    // Return false if no template/model object is selected
    if (!selectedNode) {
      return false;
    }

    // Return false if form is not modified
    if (!templateSelected) {
      return false;
    }

    // Check if there are any non-empty values in formData
    const hasNonEmptyValues = Object.entries(formData).some(([key, value]) => {
      // Ignore type, title, and description fields as they are set by default
      if (['type', 'title', 'description'].includes(key)) {
        return false;
      }

      // Check if value is non-empty
      return value !== null && value !== undefined && value !== '';
    });

    return hasNonEmptyValues && !submitFlag && !draftCreated;
  };

  const handleFormSubmit = async(e: React.FormEvent) => {
    // check for formData changes for asset status
    let asset_status = 'incomplete';
    if(allComponentStatus) {
      const values = Object.values(allComponentStatus).includes('inComplete');
      if(!values && formData.product_image) {
        asset_status = 'complete'
      }
    }

    const finalFormData = { ...formData, assetCertify: checked , asset_status};
    setSubmitFlag(true);
    setIsSubmitting(true); 
    
    // add newly created asset to asset redux after successfull creation
    const newAssetData = await handleSubmit(e, finalFormData, toast, router, API_URL, currentTemplateType, assetCategory, selectedNode?.data.id, selectedNode?.type);
    if(newAssetData) {
      dispatch(updateAssetData([ ...assetData, newAssetData]));

      // update asset series product count on successfull asset creation
      if(seriesData.length) {
        const updatedData = seriesData.map((value) => {
          if(value.product_name === newAssetData.product_name) {
            return {
              ...value,
              total_assets: Number(value.total_assets) + 1
            };
          }
          return value;
        });
        dispatch(updateAssetSeries(updatedData));
      }
      
      const encodeProductName = encodeURIComponent(newAssetData?.product_name);

      setTimeout(() => {
        router.push(`/asset-series-details/${encodeProductName}`);
      }, 500);
    }
    
    setIsSubmitting(false); 
  };

  const handleViewSwitch = (showDrafts: boolean) => {
    setShowDrafts(showDrafts);

    if (showDrafts) {
      setSelectedNode(null);
      setFormData({});
      if (isModelZero) {
        setIsSubmitDisabled(true);
      }
    } else {
      setSelectedDraft(null);
      setDraftName('');
      setIsDraftMode(false);
      setDraftDialog(false);

      if (selectedTemplate) {
        setSelectedNode({ type: "template", data: selectedTemplate });
        setTemplateData(selectedTemplate);
        if (isModelZero) {
          setIsSubmitDisabled(true);
        }
      }
    }

    setTemplateSelected(false);
    setDraftCreated(false);
    setFileUploadKey((prev) => prev + 1);
    setFileLoading({});
  };
  const handlePreselection = (
    type: string | undefined, product_name: string | undefined, templates: any[], modelObjects: any[]) => {
    //this function is the replication of manual model select , but since from asset series when we have to  come to this page and we want to auto select 
    //model object of that particular type hence this function created
    if (!templates.length || !modelObjects.length) return;

    const matchedTemplate = templates.find(
      (template) => template.parsedData?.$id === type
    );
    const matchedModelObject = modelObjects.find(
      (modelObject) => modelObject.product_name === product_name
    );

    if (matchedTemplate && matchedModelObject) {
      setSelectedNode({ type: "modelObject", data: matchedModelObject });
      setIsSubmitDisabled(false);
      setCurrentTemplateID(matchedTemplate.id);
      setTemplateData(matchedTemplate);
      setCurrentTemplateType(matchedTemplate.parsedData.$id);
      let newFormData = {
        ...matchedModelObject,
        ...matchedModelObject.properties,
        product_name: matchedModelObject.properties?.product_name || matchedModelObject.product_name || "",
      };

      delete newFormData._id;
      delete newFormData.company_id;
      delete newFormData.__v;
      delete newFormData.templateData;
      delete newFormData.properties;

      const templateTitle = matchedTemplate.parsedData?.title || matchedTemplate.title;
      setAssetCategory(templateTitle.replace("template", "").trim());
      setSchema(matchedTemplate.parsedData || null);

      const transformedData = modelObjectDataForTranslation(newFormData, matchedTemplate.parsedData);
      setFormData(transformedData);

      updateFilterOptions(matchedTemplate.parsedData?.properties || {});
    } else if (matchedTemplate) {

      setSelectedNode({ type: "template", data: matchedTemplate });
      if (isModelZero) {
        setIsSubmitDisabled(true);
      }
      setTemplateData(matchedTemplate);
      setCurrentTemplateType(matchedTemplate.parsedData.$id);
    }
  };
  const handleDraftSelect = async (draft: any) => {
    try {
      setLoading(true);

      const draftData = await fetchDraftById(draft._id);

      const associatedTemplate = templates.find(
        (template) => template.parsedData.$id === draft.type
      );

      if (associatedTemplate) {
        setSelectedDraft(draft);
        setDraftName(draft.draft_name);
        setIsDraftMode(true);
        setCurrentTemplateID(associatedTemplate.parsedData.$id);
        setCurrentTemplateType(associatedTemplate.parsedData.$id);
        setSchema(associatedTemplate.parsedData);
        setSelectedTemplate(associatedTemplate);
        setSelectedNode({ type: "template", data: associatedTemplate });
        if (isModelZero) {
          setIsSubmitDisabled(true);
        }

        // Set asset category
        const templateTitle = associatedTemplate.parsedData.title || associatedTemplate.title;
        setAssetCategory(templateTitle.replace("template", "").trim());

        // Update filter options based on template properties
        updateFilterOptions(associatedTemplate.parsedData.properties);

        // Set form data with draft properties
        const newFormData = {
          ...draftData.properties,
          type: associatedTemplate.parsedData.type,
          title: associatedTemplate.parsedData.title,
          description: associatedTemplate.parsedData.description,
        };

        setFormData(newFormData);
        setTemplateSelected(true);

        // Reset file-related states if needed
        setFileUploadKey((prev) => prev + 1);
        setFileLoading({});

        // Reset validation states
        setValidateAsset({
          product_name: false,
          asset_manufacturer_name: false,
          asset_serial_number: false,
        });

        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Draft loaded successfully",
          life: 3000,
        });
      } else {
        throw new Error("Associated template not found");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response.data.message,
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.message || "Failed to load draft data",
          life: 3000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCertifyChange = (value: any) => {
    setChecked(value);
    setFormData((prevData) => ({
      ...prevData,
      assetCertify: value,
    }));
  };

  const handleDraftNameChange = async (newName: string) => {
    if (selectedDraft && newName !== draftName) {
      const updatedData = {
        ...selectedDraft,
        draft_name: newName,
      };
      try {
        await updateDraftById(selectedDraft._id, updatedData, toast);
        setDraftName(newName);
        dispatch(fetchDrafts({ toast }));
      } catch (error) {
        console.error("Failed to update draft name:", error);
      }
    }
  };
  const handleCancel = (event: any) => {
    event.preventDefault();
    router.push("/asset-overview");
  };

  const handleCreateNewDraft = async () => {
    if (!currentTemplateType) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: t("asset:selectTemplate") });
      return;
    }
    if (!hasFormData(formData)) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: t("asset:moreData") });
      return;
    }
    try {

      const newDraft = await handleAssetDraftSave(API_URL, toast, () => { }, formData, setDraftCreated, currentTemplateType);
      if (newDraft) {
        setSelectedDraft(newDraft);
        setDraftName(newDraft.draft_name);
        setIsDraftMode(true);
        toast.current?.show({ severity: 'success', summary: 'Success', detail: t("asset:newDraftSuccess") });
      }
      dispatch(fetchDrafts({ toast }));
      router.push("/asset-overview");
    } catch (error) {
      console.error("Failed to create new draft:", error);
    }
  };


  const handleDraftDelete = async (draftId: string) => {
    try {
      await deleteDraftById(draftId, toast);
      setSelectedDraft(null);
      setDraftName('');
      dispatch(fetchDrafts({ toast }));
    } catch (error) {
      console.error("Failed to delete draft:", error);
    }
  };

  const handleUnsavedChanges = async (destinationUrl: string) => {
    if (!hasUnsavedChanges()) {
      proceedWithNavigation(destinationUrl);
      return;
    }
    if (!showDrafts && !isDraftMode && hasUnsavedChanges()) {
      await proceedWithNavigation(destinationUrl);
      return;
    }

    if (!showDrafts) {
      setDraftDialog(true);
      setPendingNavigation(destinationUrl);
      return;
    }
    else if (isDraftMode && selectedDraft) {
      const updatedData = { ...selectedDraft, properties: formData, created_at: new Date().toISOString() };
      try {
        await updateDraftById(selectedDraft._id, updatedData, toast);
        proceedWithNavigation(destinationUrl);
      } catch (error) {
        console.error("Failed to update draft:", error);
      }
    }
    else if (!isDraftMode && showDrafts) {
      setDraftDialog(true);
      setPendingNavigation(destinationUrl);
    }
    else {
      proceedWithNavigation(destinationUrl);
    }
  };
  const proceedWithNavigation = (url: string) => {
    setIsNavigating(true);
    router.push(url).then(() => {
      setIsNavigating(false);
      setPendingNavigation(null);
    });
  };

  const handleDraftSave = async () => {
    try {
      if (!showDrafts) {
        await handleAssetDraftSave(API_URL, toast, setDraftDialog, formData, setDraftCreated, currentTemplateType);
        setDraftDialog(false);
        dispatch(fetchDrafts({ toast }));
        if (pendingNavigation) {
          proceedWithNavigation(pendingNavigation);
        }
      }
      else if (selectedDraft) {
        await updateDraftById(selectedDraft._id, { ...selectedDraft, properties: formData }, toast);
        setDraftDialog(false);
        dispatch(fetchDrafts({ toast }));
        if (pendingNavigation) {
          proceedWithNavigation(pendingNavigation);
        }

      } else {
        await handleAssetDraftSave(API_URL, toast, setDraftDialog, formData, setDraftCreated, currentTemplateType);
        setDraftDialog(false);
        dispatch(fetchDrafts({ toast }));
        if (pendingNavigation) {
          proceedWithNavigation(pendingNavigation);
        }
      }
    }
    catch (err) {
      console.error("Failed to save draft:", err);
    }
  };

  const handleDraftCancel = () => {
    setDraftDialog(false);
    if (pendingNavigation) {
      proceedWithNavigation(pendingNavigation);
    }
  };

  const setTemplateData = (template: any) => {
    if (template.parsedData) {
      setAssetCategory(
        template.parsedData.title.replace("template", "").trim()
      );
      setSchema(template.parsedData);
      setFormData({
        type: template.parsedData.type,
        title: template.parsedData.title,
        description: template.parsedData.description,
      });
      updateFilterOptions(template.parsedData.properties);
      setTemplateSelected(true);
    } else {
      setAssetCategory(template.title.replace("template", "").trim());
      setSchema(null);
      setFormData({
        type: template.id,
        title: template.title,
        description: template.description,
      });
      setFilterOptions([]);
    }
    setLoading(false);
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

  const updateFilterOptions = (properties: any) => {
    const hasRelations: string[] = Object.values(properties || {})
      .filter(
        (property: any) =>
          typeof property === "object" &&
          property !== null &&
          property.hasOwnProperty("relationship") &&
          typeof property.relationship === "string"
      )
      .map((property: any) => property.relationship)
      .flat();

    const newFilterOptions = hasRelations.map((relation) => ({
      label: relation.replace("https://industry-fusion.org/base/v0.1/", ""),
      value: relation,
    }));

    setFilterOptions(newFilterOptions);
  };
  const sectionRefs = useRef<Record<string, React.RefObject<HTMLDivElement>>>({});


  if (!schema) return <div>{t("overview:loading")}...</div>;

  const handleSectionScroll = (section: string, offset = 80) => {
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


  const filterOutImageFields = (keys: string[]) => {
    return keys.filter(key => {
      const property = schema?.properties[key];
      // Only filter out Product Image/Icon from regular fields
      return !(
        property?.type === 'object' &&
        property?.contentMediaType?.startsWith('image/') &&
        key === 'product_image' ||
        key === 'product_icon'
      );
    });
  };

  const renderCard = (title: string, keys: string[]) => {

    if (!sectionRefs.current[title.toLowerCase().replace(/\s+/g, '_')]) {
      sectionRefs.current[title.toLowerCase().replace(/\s+/g, '_')] = React.createRef<HTMLDivElement>();
    }
    const filteredKeys = filterOutImageFields(keys);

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

  const iffIdentifications = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "identification" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  //const iffDocumentations = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "documentation"  &&!schema?.properties[key].readOnly  && !segregatedFieldKeys.includes(key) );

  const parameterKeys = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "parameter" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const content = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "content" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const resources = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "resource" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const modelDescription = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "model" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const packaging = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "packaging" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const instruction = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "instruction" && !segregatedFieldKeys.includes(key));

  //add new sections
  const compAndCert = Object.keys(schema.properties).filter((key) => ( schema?.properties[key].segment === "Compliance&Certification" || schema?.properties[key].segment === "compliance" ) && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const componentKeys = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "component" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const realtimeKeys = Object.keys(schema.properties).filter((key) => schema.properties[key].segment === "realtime" && !schema?.properties[key].readOnly && !segregatedFieldKeys.includes(key));

  const productInfoExcludedKeys = ["batch_type", "items_per_batch", "items_per_group", "batch_group_id"];

  const getAllImageFields = () => {
    const allImageFields: Array<{ key: string, section: string }> = [];

    if (schema?.properties) {
      [
        { keys: iffIdentifications, section: t("overview:basic_info") },
        { keys: modelDescription, section: t("overview:model_info") },
        { keys: resources, section: t("overview:resource_info") },
        { keys: parameterKeys, section: t("overview:operational_info") },
        //added new sections
        { keys: compAndCert, section: t("overview:compliance_info") },


      ].forEach(({ keys, section }) => {
        keys.forEach(key => {
          if (
            schema.properties[key]?.type === 'object' &&
            schema.properties[key]?.contentMediaType?.startsWith('image/') &&
            (schema.properties[key].title === 'Product Image' ||
              schema.properties[key].title === 'Product Icon' ||
              key === 'product_image' ||
              key === 'product_icon')
          ) {
            allImageFields.push({ key, section });
          }
        });
      });
    }
    return allImageFields;
  };
  const imageFields = getAllImageFields();

  const handleTreeSelect = (
    nodeType: "template" | "modelObject",
    data: any
  ) => {
    setSelectedNode({ type: nodeType, data });
    let templateData;
    let newFormData: Record<string, any> = {};
    if (!showDrafts) {
      setIsDraftMode(false);
      setSelectedDraft(null);
      setDraftName('');
      setDraftDialog(false);
    }
    if (nodeType === "template") {
      delete data.properties;
      templateData = data;
      newFormData = {}; // Clear form data when selecting a new template
      setIsDraftMode(true);
      if (isModelZero) {
        setIsSubmitDisabled(true);
      }
    } else if (nodeType === "modelObject") {
      templateData = templates.find((t) => t.parsedData.$id === data.type);
      if (!templateData) {
        return;
      }
      if (data.auto_cert === true) {
        setChecked(true);
      } else {
        setChecked(false);
      }
      setIsSubmitDisabled(false);
      setIsDraftMode(true);
      // Prefill the form with model object data
      newFormData = {
        ...data,
        ...data.properties,
        product_name: data.properties?.product_name || data.product_name || "",
      };

      delete newFormData._id;
      delete newFormData.company_id;
      delete newFormData.__v;
      delete newFormData.templateData;
      delete newFormData.properties;
      setCurrentTemplateID(templateData.id);
      const templateTitle = templateData.parsedData?.title || templateData.title;
      setAssetCategory(templateTitle.replace("template", "").trim());
      setSchema(templateData.parsedData || null);
      setCurrentTemplateType(templateData.parsedData.$id);
      const transformedData = modelObjectDataForTranslation(newFormData, templateData.parsedData);
      setFormData(transformedData);
    }

    if (templateData && templateData.$id !== undefined) {
      setCurrentTemplateID(templateData.id);
      setTemplateData(templateData);
      setCurrentTemplateType(templateData.parsedData.$id);
      const templateTitle =
        templateData.parsedData?.title || templateData.title;
      setAssetCategory(templateTitle.replace("template", "").trim());
      setSchema(templateData.parsedData || null);
      updateFilterOptions(templateData.parsedData?.properties || {});
      setFormData(newFormData);
    }
  };
  // const sectionOverviewConfig = {
  //   "Model Info": "inComplete",
  //   "Additional Info": "complete"
  // }

  return (
    <BlockUI blocked={loading}>
      <Toast ref={toast} />
      <div className="flex">
        <Sidebar />
        <div className="main_content_wrapper">
          <div className="navbar_wrapper">
            <Navbar navHeader={t("asset:createAsset")} />
          </div>
          <div className="container-fluid create-asset-form-container d-flex">
            {!isLoading ? (
              <CreateAssetTour></CreateAssetTour>):null
            }

            <ToggleSidebar
              showDrafts={showDrafts}
              setShowDrafts={handleViewSwitch}
              templates={templates}
              modelObjects={modelObjects}
              onNodeSelect={handleTreeSelect}
              onDraftSelect={handleDraftSelect}
              onDraftDelete={handleDraftDelete}
              onCreateNewDraft={handleCreateNewDraft}
              selectedDraftName={selectedDraft?.draft_name}
            />

            <div className="model-form-container">
                <div className="model-form-content">
                  <div className={`${message && isSubmitDisabled ? "pt-4 px-4" : ""}`} style={{backgroundColor: 'white'}}>
                      {message && isSubmitDisabled && (
                        <Message
                          severity={message.severity}
                          text={message.text}
                          className="global-message"
                        />
                      )}
                        {/* <ModelFieldMessage
                          modelName={selectedNode.data.product_name}
                        /> */}
                    </div>
                  <div className="form-header-wrapper">
                    <h5 className="template-heading">
                      {selectedNode?.type === "template"
                        ? capitalizeAfterSpace(assetCategory)
                        : capitalizeAfterSpace(assetCategory)}
                    </h5>
                    <div className="product_actions_wrapper">
                    <Button className="global-button is-grey" disabled={!selectedNode}>
                        <Image src="/button_icons/preview_icon.svg" width={18} height={18} alt="Preview icon" />
                        <div>{t("asset:preview")}</div>
                        </Button>
                        <Button className="global-button is-grey" onClick={(e) => handleReset(
                                  e,
                                  formData,
                                  setFormData,
                                  schema,
                                  uploadedFileKeys,
                                  setFileUploadKey,
                                  toast
                                )} disabled={!selectedNode}>
                      <Image src="/button_icons/clear_template_icon.svg" width={18} height={18} alt="Preview icon" />
                        <div>{t("asset:clear_template")}</div>
                        </Button>
                    </div>
                  </div>
                  <form onSubmit={handleFormSubmit}>
                      {isSubmitting ? (
                       <div  style={{height:"50vh" ,marginTop:"10%"}}><LoadingCircle /> </div> ) : (
                      <><div className="custom-form-layout">
                            {/* Left Side - Image Fields */}
                            <div className="product_main_image_wrapper">
                            <div className="product_sticky_image_panel">
                            <ProductModelCard nodeSelected={!!selectedNode} companyCertified={isCompanyCertified} toast={toast} API_URL={API_URL} format="asset" modelData={formData} modelName={selectedNode?.data?.product_name}/>
                            </div>
                            </div>

                            {/* Right Side - Input Fields */}
                            <div
                              className={`custom-cards-container ${!imageFields.length ? "full-width" : ""}`}
                            > 
                            <TemplateDropdown
                              templates={templates}
                              modelObjects={modelObjects}
                              onNodeSelect={handleTreeSelect}
                              templateName=""
                              disableTemplateSelection={false}
                              onDraftSelect={handleDraftSelect}
                              source="fromCreateProductPage"
                            />
                            {selectedNode ? (
                            <>
                              {renderCard(t("overview:product_info"), getNonModelProperties(schema, productInfoExcludedKeys))}
                              {renderCard(t("overview:component"), componentKeys)}
                              {renderCard(t("overview:realtime"), realtimeKeys)}
                              <div className="custom-card-title highlight">{t("overview:model_information")}</div>
                              {renderCard(t("overview:basic_info"), getModelProperties(schema, iffIdentifications))}
                              {renderCard(t("overview:model_info"), getModelProperties(schema, modelDescription))}
                              {renderCard(t("overview:compliance_info"), getModelProperties(schema, compAndCert))}
                              {renderCard(t("overview:operational_info"), getModelProperties(schema, parameterKeys))}
                              {renderCard(t("overview:resource_info"), getModelProperties(schema, resources))}
                              {renderCard(t("overview:ingredients_info"), getModelProperties(schema, content))}
                              {renderCard(t("overview:packaging_info"), getModelProperties(schema, packaging))}
                              {renderCard(t("overview:instructions_info"), getModelProperties(schema, instruction))}
                            </>
                          ) : null}

                            </div>
                            {/* Section Overview */}
                            <div className="product_section_overview_track">
                              <div className="product_section_overview_sticky">
                                <div className="product_section_overview">
                                  <SectionOverview
                                    config={Object.fromEntries(Object.entries(allComponentStatus).slice(0, 2))}
                                    // config={sectionOverviewConfig}
                                    handleSectionScroll={handleSectionScroll}
                                    nodeSelected={!!selectedNode}
                                    type="product"
                                  />
                                </div>
                                <AutoCertifyCard nodeSelected={!!selectedNode} autoCertified={formData.asset_cert ?? null} format="asset" imgUrl={formData.product_image} toast={toast} API_URL={API_URL} checked={checked} disabled={!isCompanyCertified || isProductCertCountZero} setChecked={(value) => handleCertifyChange(value)} errorMessage={isCompanyCertified && !isProductCertCountZero
                                  ? t("asset:assetCertify")
                                  : isProductCertCountZero
                                    ? t("asset:productCertCheckbox1")
                                    : t("asset:productCertCheckbox2")} />
                              </div>
                            </div>
                          </div><div
                            className="form-btn-container flex justify-content-end align-items-center mt-3 sticky_button_wrapper"
                            style={{ borderTop: "1px solid #f3f3f5" }}
                          >
                              <Button className="global-button is-grey" type="button" onClick={() => handleCreateNewDraft()} disabled={!selectedNode}>
                      <Image src="/button_icons/paint_brush.svg" width={18} height={18} alt="Preview icon" />
                        <div>{t("asset:save_close_draft")}</div>
                        </Button>
                              <Button
                                className="global-button is-red"
                                type="button"
                                onClick={handleCancel}>
                                  <Image src="/button_icons/close_icon_white.svg" width={18} height={18} alt="Preview icon" />
                                  <div>{t("button:cancel")}</div>
                                </Button>
                              <Button
                                type="submit"
                                className="global-button is-blue"
                                disabled={isSubmitDisabled || !selectedNode}>
                                  <Image src="/button_icons/save_icon.svg" width={18} height={18} alt="Preview icon" />
                                  <div>{t("asset:createAsset")}</div>
                               </Button>
                            </div>
                            </>
                       )}
                    </form>
                </div>
            </div>
          </div>
        </div>
      </div>
      {(isDraftMode && !showDrafts && draftDialog && !draftCreated) ||
      (!isDraftMode && !submitFlag && showDrafts && draftDialog) ? (
        <DraftDialog
          draftDialog={draftDialog}
          setDraftDialog={setDraftDialog}
          formValues={formData}
          setDraftCreated={setDraftCreated}
          currentTemplateType={currentTemplateType}
          onSave={handleDraftSave}
          onCancel={handleDraftCancel}
          isTemplateMode={!showDrafts}
        />
      ) : null}
    </BlockUI>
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
        "overview",
        "edit","ui-guide-custom-tooltip"
      ])),
    },
  };
}

export default CreateAssetForm;
