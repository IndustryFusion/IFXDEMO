import dynamic from 'next/dynamic';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import Navbar from '@/components/navbar';
import { MainForm } from './pdt-main-form';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Schema } from '@/interfaces/assetTypes';
import { getModelDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';

const Sidebar = dynamic(() => import('@/components/sidebar'), { ssr: false });

const CreateModelPDT: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);


  const templates       = useSelector((s: RootState) => s.templates.templates);
  const templateDetails = useSelector((s: RootState) => s.templates.templateDetails);
  const modelObjects    = useSelector((s: RootState) => s.modelObjects.items);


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

  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    setIsDraftMode(true);

    if (nodeType === 'template') {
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

    if (nodeType === 'modelObject' && templateData) {
   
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
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);


  return (
    <div className="flex">
      <Sidebar />

      <div className="main_content_wrapper">
        <Navbar navHeader="Create Model Object" />

        <div className="model-create-container">
          <MainForm
            schema={schema}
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
            onNodeSelect={handleNodeSelect}
            onDraftSelect={handleDraftSelect}
            source="fromProductModelPage"
          />
        </div>
      </div>
    </div>
  );
};

export default CreateModelPDT;
