
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Schema } from '@/interfaces/assetTypes';
import { getModelDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';
import '@/styles/pdt-form/index.css'
import { ViewMainForm } from './view-pdt-main-form';
import { useRouter } from 'next/router';
import { store } from '@/redux/store';
import { getMongoTemplateByType } from '@/utility/templates';
import { getModelDraftByName } from '@/utility/model-drafts';

const ViewModelPDT: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);


  const templates       = useSelector((s: RootState) => s.templates.templates);
  const modelObjects    = useSelector((s: RootState) => s.modelObjects.modelObjects);

  const [schema,             setSchema]             = useState<Schema>({ properties: {} } as any);
  const [templateProperties, setTemplateProperties] = useState<Record<string, any>>({});
  const [formData,           setFormData]           = useState<Record<string, any>>({});
  const [focusedFields,      setFocusedFields]      = useState<Record<string, boolean>>({});
  const [fileUploadKey,      setFileUploadKey]      = useState(0);
  const [fileLoading,        setFileLoading]        = useState({});
  const [allComponentStatus, setAllComponentStatus] = useState<Record<string, string>>({});
  const [assetCategory,      setAssetCategory]      = useState('');
  const [modelObjecType,     setModelObjecType]     = useState('');

  const [selectedTemplate,   setSelectedTemplate]   = useState<any>(null);
  const [selectedDraft,      setSelectedDraft]      = useState<any>(null);
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  const [isDraftMode,        setIsDraftMode]        = useState(false);
  const [draftCreated, setDraftCreated] = useState(false)
  const [loading, setLoading] = useState<boolean>(false);
  
  const router = useRouter(); 
  let { value, type } = router.query as {
    value: string,
    type: string
  };
  const encodedProductName = decodeURIComponent(value);
  const [selectedProductName, setSelectedProductName] = useState(encodedProductName);
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);

  const fetchDraftData = async (draftName: string) => {
    try {
      setLoading(true);
      if (draftName) {
        const draftData = await getModelDraftByName(draftName);
        if (draftData.data) {
          setFormData(draftData.data.properties);
          setSelectedProductName(draftData.data.draft_name || "");

          // Configure template-related details
          const response = await getMongoTemplateByType(btoa(draftData.data.type));
          if(response && response.data) {
            const template = response.data;
            setSchema(template as Schema);
            setTemplateProperties(template.properties || {});
            setPropertyKeys(Object.keys(template.properties || {}));
            setAssetCategory(template.title.replace(" template", ""));
            const encodedTemplateId = btoa(template.$id);
            setExpandedTemplateId(encodedTemplateId);
          }
        }
      } else {
        showToast(toastRef, "error", "Error", "Cannot able to get asset Id");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toastRef, "error", "Error", error.response.data.message);
      } else {
        showToast(toastRef, "error", "Error", "Error fetching template");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(encodedProductName === 'undefined'){
      return
    }
    if(type === "model") {
      if (templates.length > 0 && !expandedTemplateId && type === "model") {
        if (encodedProductName && modelObjects && modelObjects.length > 0) {
          const modelObject = modelObjects.find(
            (mo) =>
              mo.product_name === encodedProductName ||
              mo.product_name === encodedProductName.replace(/_batch$/, "") ||
              mo.properties?.product_name === encodedProductName ||
              mo.properties?.product_name ===
              encodedProductName.replace(/_batch$/, "")
          );
          
          if (modelObject) {
            const encodedTemplateId = btoa(modelObject.type);
            setExpandedTemplateId(encodedTemplateId);
            handleNodeSelect("modelObject", modelObject);
          } else {
            showToast(toastRef, "error", "Error", "Model object not found");
            router.push("/asset-series");
          }
        }
      }
    } else if(type === "draft") {
      fetchDraftData(encodedProductName);
    }else if(type === "modelArchive"){
      
    }
  }, [templates, modelObjects, encodedProductName]);

  const preprocessModelObjectData = (data: Record<string, any>) => {
    // Flatten nested properties
    const flattenedData = { ...data, ...(data.properties || {}), ...(data.live_data || {}), ...(data.relationship || {}) };

    // Restructure translations and main fields
    Object.keys(flattenedData).forEach((key) => {
      if (key.endsWith("_translations")) {
        const baseKey = key.replace("_translations", "");
        if (!flattenedData[baseKey]) {
          flattenedData[baseKey] = flattenedData[key];
        }
      }
    });

    // Clean up unwanted nesting
    delete flattenedData.properties;

    return flattenedData;
  };


  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = async(
    nodeType: 'template' | 'modelObject',
    data: any,
  ) => {
    setIsDraftMode(true);
    try {
      setLoading(true);
      if (nodeType === 'template') {
        setSelectedTemplate(data);
        setExpandedTemplateId(data._id || data.id);

        const response = await getMongoTemplateByType(data._id || data.id); 
        if(response && response.data) {
          const template = response.data;
          setModelObjecType(template.$id);
          setTemplateProperties(template.properties || {});
          setSchema(template as Schema);

          const assetCategoryType = template.title.replace(' template', '');
          setAssetCategory(assetCategoryType);
        }
        setFormData({});
        setSelectedDraft(null);
      }

      if (nodeType === 'modelObject') {
        const processedData = preprocessModelObjectData(data);
        setFormData(processedData);
        setSelectedProductName(data.product_name || "");

        // Configure template-related details
        const response = await getMongoTemplateByType(btoa(data.type)); 
        if(response && response.data) {
          const template = response.data;
          const encodedTemplateId = btoa(template.$id);
          setExpandedTemplateId(encodedTemplateId);
          setTemplateProperties(template.properties || {});
          setPropertyKeys(Object.keys(template.properties || {}))
          const assetCategoryType = template.title.replace(' template', '');
          setAssetCategory(assetCategoryType);
          setModelObjecType(template.$id);
          setSchema(template as Schema);
        }
      }
    } catch(err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch model');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleDraftSelect = async (draftId: string) => {
    try {
      const draft = await getModelDraftById(draftId);

      const response = await getMongoTemplateByType(btoa(draft.type));
      if(response && response.data) {
        const template = response.data;
        setTemplateProperties(template.properties || {});
        setSchema(template || {});
      } else {
        showToast(toastRef, 'error', 'Template Mismatch',
          "The draft's type doesn’t match any available template.");
      }

      setFormData(draft.properties);
      setModelObjecType(draft.type);
      setAssetCategory(draft.type);
      setIsDraftMode(true);

      setSelectedDraft(draft);
      setExpandedTemplateId(draft.type);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch model draft');
      }
    }
  };


  useEffect(() => {
    async function fetchData() {
      try {
        await dispatch(fetchTemplates());
        await dispatch(fetchModelObjects());
      } catch (error: any) {
        if (axios.isAxiosError(error)) {
          showToast(toastRef, "error", "Error", error.response?.data.message);
        } else {
          showToast(
            toastRef,
            "error",
            "Error",
            error.message || "Error fetching template"
          );
        }
      }
    }
    fetchData();
  }, [dispatch, router]);

  if(encodedProductName === 'undefined'){
    return (
      <div className='flex justify-content-center p-4'>Model Data not Found</div>
    )
  }


  return (
    <div className="main_content_wrapper-pdt-form-model">
        <ViewMainForm
          schema={schema}
          setSchema={setSchema}
          formData={formData}
          setFormData={setFormData}
          focusedFields={focusedFields}
          setFocusedFields={setFocusedFields}
          fileUploadKey={fileUploadKey}
          setFileLoading={setFileLoading}
          fileLoading={fileLoading}
          API_URL={process.env.NEXT_PUBLIC_IFX_BACKEND_URL!}
          toast={toastRef}
          assetCategory={assetCategory}
          setAllComponentStatus={setAllComponentStatus}
          templates={templates}
          modelObjects={modelObjects}
          source="fromProductModelPage"
          isDraftMode={isDraftMode}
          selectedDraft={selectedDraft}
          modelObjecType={modelObjecType}
          loading={loading}
        />
    </div>
  );
};

export default ViewModelPDT;
