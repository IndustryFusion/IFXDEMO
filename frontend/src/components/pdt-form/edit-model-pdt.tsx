
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import { MainForm } from './pdt-main-form';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Schema } from '@/interfaces/assetTypes';
import { getModelDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';
import '@/styles/pdt-form/index.css'
import { EditMainForm } from './edit-pdt-main-form';
import { useRouter } from 'next/router';
const EditModelPDT: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);


  const templates       = useSelector((s: RootState) => s.templates.templates);
  const templateDetails = useSelector((s: RootState) => s.templates.templateDetails);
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
  const [isDraftMode,        setIsDraftMode]        = useState(true);
  const [draftCreated, setDraftCreated] = useState(false); 
  const [templateKey, setTemplateKey] = useState(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);

  const router = useRouter(); 
  let { productName, type } = router.query as {
    productName: string,
    type: string
  };

  const encodedProductName = decodeURIComponent(productName);
  const [selectedProductName, setSelectedProductName] = useState(encodedProductName);

  useEffect(() => {
    if(type === "model-edit") {
      if (templates.length > 0 && !expandedTemplateId && type === "model-edit") {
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
            const template = templates.find(
              (t) => t.parsedData.$id === modelObject.type
            );
            if (template) {
              const encodedTemplateId = btoa(template.id);
              setExpandedTemplateId(encodedTemplateId);
              handleNodeSelect("modelObject", modelObject);
            } else {
              showToast(
                toastRef,
                "error",
                "Error",
                "Template not found for this model object"
              );
              router.push("/asset-series");
            }
          } else {
            showToast(toastRef, "error", "Error", "Model object not found");
            router.push("/asset-series");
          }
        }
      }
    } else if(type === "draft") {
      // fetchDraftData(encodedProductName);
    }else if(type === "modelArchive"){
      
    }
  }, [templates, modelObjects, encodedProductName]);

  const preprocessModelObjectData = (data: Record<string, any>) => {
    // Flatten nested properties
    const flattenedData = { ...(data.properties || {}), ...(data.live_data || {}), ...(data.relationship || {}) };

    // Restructure translations and main fields
    Object.keys(flattenedData).forEach((key) => {
      if (key.endsWith("_translations")) {
        const baseKey = key.replace("_translations", "");
        if (!flattenedData[baseKey]) {
          flattenedData[baseKey] = flattenedData[key];
        }
      }
    });

    return flattenedData;
  };


  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = (
    nodeType: 'template' | 'modelObject',
    data: any,
  ) => {
    setIsDraftMode(true);

    if (nodeType === 'template') {
      setTemplateKey(k => k + 1); 
      setSelectedTemplateName(
        data.title ?? data.parsedData?.title?.replace(' template', '') ?? ''
      );
      setSelectedTemplate(data);
      setExpandedTemplateId(data._id || data.id);

      const template = templateDetails[data._id || data.id];
      if (template?.parsedData) {
        setModelObjecType(template.parsedData.$id);
        setTemplateProperties(template.parsedData.properties || {});
        setSchema(template.parsedData as Schema);

        const assetCategoryType = template.parsedData.title.replace(' template', '');
        setAssetCategory(assetCategoryType);

        setFormData({});
        setSelectedDraft(null);
      }
    }

    if (nodeType === 'modelObject') {
      const processedData = preprocessModelObjectData(data);
      setFormData(processedData);
      setSelectedProductName(data.product_name || "");

      // Configure template-related details
      const matchingTemplate = templates.find((t) => t.parsedData.$id === data.type);
      if (matchingTemplate) {
        const encodedTemplateId = btoa(matchingTemplate.id);
        setExpandedTemplateId(encodedTemplateId);
        setTemplateProperties(matchingTemplate.parsedData.properties || {});
        setPropertyKeys(Object.keys(matchingTemplate.parsedData.properties || {}));
        setAssetCategory(matchingTemplate.parsedData.title.replace(" template", ""));

        setModelObjecType(matchingTemplate.parsedData.$id);
        setTemplateProperties(matchingTemplate.parsedData.properties || {});
        setSchema(matchingTemplate.parsedData as Schema);
      }
    }
  };


  const handleDraftSelect = async (draftId: string) => {
    try {
      const draft = await getModelDraftById(draftId);

      const matchId = Object.keys(templateDetails).find(
        tid => templateDetails[tid]?.parsedData?.$id === draft.type,
      );

      if (!matchId) {
        showToast(toastRef, 'error', 'Template Mismatch',
          "The draft's type doesn’t match any available template.");
        return;
      }

      const matched = templateDetails[matchId];

      setFormData(draft.properties);
      setModelObjecType(draft.type);
      setAssetCategory(draft.type);
      setIsDraftMode(true);

      setSelectedDraft(draft);
      setExpandedTemplateId(matchId);

      setTemplateProperties(matched.parsedData.properties || {});
      setSchema(matched.parsedData as Schema);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch model draft');
      }
    }
  };


  useEffect(() => {
    if(type === "model-edit") {
      dispatch(fetchTemplates());
      dispatch(fetchModelObjects());
    }
  }, [dispatch]);


  return (
    <div className="main_content_wrapper-pdt-form-model">
        <EditMainForm
          schema={schema}
          setSchema={setSchema}
          formData={formData}
          setFormData={setFormData}
          selectedTemplateName={selectedTemplateName}
          focusedFields={focusedFields}
          setFocusedFields={setFocusedFields}
          fileUploadKey={fileUploadKey}
          setFileLoading={setFileLoading}
          fileLoading={fileLoading}
          API_URL={process.env.NEXT_PUBLIC_IFX_BACKEND_URL!}
          toast={toastRef}
          assetCategory={assetCategory}
          setAllComponentStatus={setAllComponentStatus}
          allComponentStatus={allComponentStatus}
          templates={templates}
          modelObjects={modelObjects}
          onNodeSelect={handleNodeSelect}
          onDraftSelect={handleDraftSelect}
          source="fromProductModelPage"
          isDraftMode={isDraftMode}
          selectedDraft={selectedDraft}
          modelObjecType={modelObjecType}
          setDraftCreated={setDraftCreated}
        />
    </div>
  );
};

export default EditModelPDT;
