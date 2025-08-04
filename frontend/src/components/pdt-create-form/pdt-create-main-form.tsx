
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates, updateTemplateData } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Schema } from '@/interfaces/assetTypes';
import { getModelDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';
import CreatePDTMainForm from './pdt-create-form';
import { store } from '@/redux/store';

export const CreatePDTForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);


  const templates       = useSelector((s: RootState) => s.templates.templates);
  const templateDetails = useSelector((s: RootState) => s.templates.templateDetails);
  const {modelObjects,status,error} = useSelector((s: RootState) => s.modelObjects);
  const [selectedModelObject, setSelectedModelObject] = useState<any | null>(null);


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

  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    console.log("nodeType ",nodeType)
    setIsDraftMode(true);

    if (nodeType === 'template') {
      setTemplateKey(k => k + 1); 
      setSelectedTemplate(data);
      setExpandedTemplateId(data._id || data.id);
      let template = templateDetails[data._id || data.id];
      setSelectedTemplateName(template.title);
      if(template) {
        if(!template.parsedData) {
          const resultAction = await dispatch(updateTemplateData(template.title));
          if (updateTemplateData.fulfilled.match(resultAction)) {
            templateData = store.getState().templates.templateDetails[templateData.id];
          }
        } 
        setModelObjecType(template.parsedData.$id);
        setTemplateProperties(template.parsedData.properties || {});
        setSchema(template.parsedData || {});
        const assetCategoryType = template.parsedData.title.replace(' template', '');
        setAssetCategory(assetCategoryType);

        setFormData({});
        setSelectedDraft(null);
      }
    }
    console.log("templateData",templateData)
    if (nodeType === 'modelObject' && templateData) {
      setTemplateKey(k => k + 1);
      
      // Fill the form with the object’s actual data
      let filteredData = { ...data, ...(data.properties || {}), ...(data.live_data || {}), ...(data.relationship || {}) };
      delete filteredData.properties;
      delete filteredData.live_data;
      delete filteredData.relationship;
      delete filteredData.templateData;
      setFormData(filteredData);

      if(templateData) {
        if(!templateData.parsedData) {
          const resultAction = await dispatch(updateTemplateData(templateData.title));
          if (updateTemplateData.fulfilled.match(resultAction)) {
            templateData = store.getState().templates.templateDetails[templateData.id];
          }
        } 
        setModelObjecType(templateData.parsedData.$id);
        setTemplateProperties(templateData.parsedData.properties || {});
        setSchema(templateData.parsedData || {});
        const assetCategoryType = templateData.parsedData.title.replace(' template', '');
        setAssetCategory(assetCategoryType);
        
        // Useful for headings / breadcrumbs in the UI
        setSelectedTemplateName(templateData.parsedData.title?.replace(' template', '') ?? '');
        setExpandedTemplateId(templateData._id || templateData.id);
      }
  
      // Clear any draft / template selection states
      setSelectedTemplate(null);
      setSelectedDraft(null);
      setSelectedModelObject(data);
      return;
    }
  };


  const handleDraftSelect = async (draftId: string) => {
    try {
      const draft = await getModelDraftById(draftId);

      let matchedTemplate = templateDetails[draft.type];

      if (!matchedTemplate) {
        showToast(toastRef, 'error', 'Template Mismatch',
          "The draft's type doesn’t match any available template.");
        return;
      }
      if(!matchedTemplate.parsedData) {
        const resultAction = await dispatch(updateTemplateData(matchedTemplate.title));
        if (updateTemplateData.fulfilled.match(resultAction)) {
          matchedTemplate = store.getState().templates.templateDetails[matchedTemplate.id];
        }
      } 
      setTemplateProperties(matchedTemplate.parsedData.properties || {});
      setSchema(matchedTemplate.parsedData || {});
  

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
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);


  return (
    <div className="main_content_wrapper-pdt-form-model">
        <CreatePDTMainForm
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
          allComponentStatus={allComponentStatus}
          setAllComponentStatus={setAllComponentStatus}
          templates={templates}
          modelObjects={modelObjects}
          selectedModelObject={selectedModelObject}
          onNodeSelect={handleNodeSelect}
          onDraftSelect={handleDraftSelect}
          source="productType"
          isDraftMode={isDraftMode}
          selectedDraft={selectedDraft}
          modelObjecType={modelObjecType}
          setDraftCreated={setDraftCreated}
        />
    </div>
  );
};

export default CreatePDTForm;
