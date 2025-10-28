
import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import '@/styles/pdt-form/index.css';
import { store } from '@/redux/store';
import ModelDraftDialog from '../draft/model-draft-dialog';
import { useRouter } from 'next/router';
import { getModelDraftByName } from '@/utility/model-drafts';
import { getMongoTemplateByType } from '@/utility/templates';
import { useDirtyPath } from '@/utility/pdt-form/utils';
type PopStateInput = { url: string; as: string; options: { shallow?: boolean } };
export type MainFormHandle = {
  saveDraft: () => Promise<void>;
  setSuccessfullyCreated: React.Dispatch<React.SetStateAction<boolean>>;
};

const CreateModelPDT: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);
  const router    = useRouter();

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
  const [draftCreated, setDraftCreated] = useState(false); 
  const [templateKey, setTemplateKey] = useState(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  
  const [isResolvingMode, setIsResolvingMode] = useState(false);
  const [isDirty, setIsDirty]                 = useState(false);
  const [draftDialog, setDraftDialog]         = useState(false);
  const [pendingUrl, setPendingUrl]           = useState<string | null>(null);
  const mainFormRef = useRef<MainFormHandle>(null);
  const [pendingIsPop, setPendingIsPop]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccessfullyCreated, setIsSuccessfullyCreated] = useState(false);
  const [xanaFormData, setXanaFormData] = useState<Record<string,any>>({});

  useEffect(() => {
    if (isSuccessfullyCreated) {
      setDraftDialog(false);
    }
  }, [isSuccessfullyCreated]);
  const { setBaseline, applyChange, hasChanges } = useDirtyPath(setIsDirty);
  const continueNavRef = useRef(false); 
  const MODEL_DRAFT_NAME_KEY = 'model_pdt_draft_name';
  const hasLocalModelDraftName = () => (typeof window !== 'undefined') && !!localStorage.getItem(MODEL_DRAFT_NAME_KEY);

  const extractFirstDraft = (res: any) =>
    Array.isArray(res?.data) ? res.data[0] ?? null
    : (res?.data && typeof res.data === 'object') ? res.data
    : (res && typeof res === 'object') ? res
    : null;

  const getDefaultProductName = (productName: Record<string, any> | string): string => {
    if (typeof productName === 'string') return productName;
    if (productName && typeof productName === 'object') {
      for (const lang in productName) {
        if (productName[lang]?.default === true) return productName[lang].value || '';
      }
    }
    return '';
  };



  console.log("formData",formData)

  const resolveDraftMode = useCallback(async () => {

    if (!Object.prototype.hasOwnProperty.call(formData ?? {}, 'product_name')) {
      setIsUpdateMode(false);
      return;
    }

    const name = getDefaultProductName((formData as any).product_name);
    if (!name) {
      setIsUpdateMode(false);
      return;
    }

    try {
      const resp = await getModelDraftByName(name);
      const doc = extractFirstDraft(resp);
      const id  = doc?._id || doc?.id || null;
      setIsUpdateMode(Boolean(id));
    } catch {
      setIsUpdateMode(false);
    }
  }, [formData?.product_name]);


  useEffect(() => {
    if (!draftDialog) return;
    const t = setTimeout(() => resolveDraftMode(), 250); 
    return () => clearTimeout(t);
  }, [draftDialog, formData?.product_name, resolveDraftMode]);

  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    try {
      setLoading(true);
      setIsDraftMode(true);
      if (nodeType === 'template') {
        setTemplateKey(k => k + 1); 
        setSelectedTemplateName(
          data.title ?? data?.title?.replace(' template', '') ?? ''
        );
        setSelectedTemplate(data);
        setExpandedTemplateId(data._id || data.id);

        const response = await getMongoTemplateByType(btoa(data._id || data.id));
        if(response && response.data) {
          const template =response.data;
          console.log("template ",template)
          setModelObjecType(template.$id);
          setTemplateProperties(template.properties || {});
          setSchema(template as Schema);

          const assetCategoryType = template.title.replace(' template', '');
          setAssetCategory(assetCategoryType);

          setFormData({});
          setBaseline({});
          setSelectedDraft(null);
          setIsDirty(false);
        }
      }

      if (nodeType === 'modelObject' && templateData) {
    
      }
    } catch(err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch model draft');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFormDataChange = useCallback((updater: any) => {
    setFormData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      applyChange(prev, next);
      return next;
    });
  }, [applyChange]);
  const handleDraftSelect = async (draft: Record<string,any>) => {
    try {
      setLoading(true);
      const response = await getMongoTemplateByType(btoa(draft.type)); 
      if(response && response.data) {
        const template = response.data;
        setTemplateProperties(template.properties || {});
        setSchema(template || {});
        setSelectedTemplateName(
          draft.draft_name ?? ""
        );
      } else {
        showToast(toastRef, 'error', 'Template Mismatch',
          "The draft's type doesn’t match any available template.");
        return;
      }

      setFormData(draft.properties);
      setModelObjecType(draft.type);
      setAssetCategory(draft.type);
      setIsDraftMode(true);

      setSelectedDraft(draft);
      setExpandedTemplateId(draft.type);
      setBaseline(draft.properties);
      setIsDirty(false);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch model draft');
      }
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);

  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      if (continueNavRef.current) { continueNavRef.current = false; return; }
      if (!hasChanges() || isSuccessfullyCreated) return; // Allow navigation if no changes or after success
      if (url === router.asPath) return;

      setPendingUrl(url);
      setPendingIsPop(false);

      setIsResolvingMode(true);
      Promise.resolve()
        .then(() => resolveDraftMode())
        .finally(() => {
          setIsResolvingMode(false);
          if (!isSuccessfullyCreated) {
            setDraftDialog(true);
          }
        });

      router.events.emit('routeChangeError');
      throw 'Route change aborted by unsaved changes';
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
       if (!hasChanges() || continueNavRef.current || isSuccessfullyCreated) return;
      e.preventDefault();
      e.returnValue = ''; 
    };



  const popStateGuard = ({ as }: PopStateInput) => {

    if (continueNavRef.current) { 
      continueNavRef.current = false; 
      return true; 
    }


    if (as === router.asPath) return true;

    if (hasChanges() && !isSuccessfullyCreated) {      
      setPendingUrl(as);         
      setPendingIsPop(true);
      setIsResolvingMode(true);
      Promise.resolve()
        .then(() => resolveDraftMode())
        .finally(() => {
          setIsResolvingMode(false);
          if (!isSuccessfullyCreated) {
            setDraftDialog(true);
          }
        });
      return false;              
    }

    return true;
  };

    router.events.on('routeChangeStart', handleRouteChangeStart);
    window.addEventListener('beforeunload', handleBeforeUnload);
    router.beforePopState(popStateGuard as any);

    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      router.beforePopState(() => true);
    };
  }, [hasChanges, router, isSuccessfullyCreated]);

  const goToPending = (as?: string | null) => {
    if (!as) return;

    continueNavRef.current = true;

    Promise.resolve().then(() => router.push(as));
  };

  const handleCancel = useCallback(() => {

    if (isSuccessfullyCreated) { 
      setDraftDialog(false);
      return; 
    }

    if (!hasChanges()) { 
      router.back(); 
      return; 
    }

    if (!isSuccessfullyCreated) {
      setDraftDialog(true);
    }
  }, [hasChanges, router, isSuccessfullyCreated]);


  const resetBaseline = useCallback((fd: Record<string, any>) => {
    setBaseline(fd);
    setIsDirty(false);
  }, [setBaseline]);


  const handleDialogSave = useCallback(async () => {
    if (!hasChanges()) {
      setDraftDialog(false);
      const target = pendingUrl;
      setPendingIsPop(false);
      setPendingUrl(null);
      if (target) {
        goToPending(target);
      } else {
        router.back();
      }
      return;
    }

    try {
      await mainFormRef.current?.saveDraft();
      setBaseline(formData);
      setIsDirty(false);
      setDraftDialog(false);

      const target = pendingUrl;      
      setPendingIsPop(false);
      setPendingUrl(null);

      if (target) {
        goToPending(target);
      }else {
        router.back();
      }
    } catch {

    }
  }, [pendingUrl, hasChanges]);

  const handleDialogCancel = useCallback(() => {
    setDraftDialog(false);
    setIsDirty(false);

    const target = pendingUrl;
    setPendingIsPop(false);
    setPendingUrl(null);

    if (target) {
      goToPending(target);
    }else {
      router.back();
    }
  }, [pendingUrl]);


  return (
    <div className="main_content_wrapper-pdt-form-model">
        <MainForm
          ref={mainFormRef}           
          schema={schema}
          setSchema={setSchema}
          formData={formData}
          setFormData={handleFormDataChange}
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
          isDirty={isDirty}
          setIsDirty={setIsDirty as any}
          loading={loading}
          openDraftDialog={() => setDraftDialog(true)}
          onCancel={handleCancel}
          resetBaseline={resetBaseline}
          setIsSuccessfullyCreated={setIsSuccessfullyCreated}
          xanaFormData={xanaFormData}
          setXanaFormData={setXanaFormData}
        />
      <ModelDraftDialog
        draftDialog={draftDialog}
        setDraftDialog={setDraftDialog}
        formValues={formData}
        setDraftCreated={setDraftCreated}
        currentTemplateType={modelObjecType}
        onSave={handleDialogSave}
        onCancel={handleDialogCancel}
        isUpdate={hasLocalModelDraftName()}
        isResolving={false}
        productName={
          typeof formData?.product_name === 'string'
            ? formData.product_name
            : (Object.values(formData?.product_name ?? {}) as any[]).find((x: any) => x?.default)?.value || ''
        }
      />



    </div>
  );
};

export default CreateModelPDT;
