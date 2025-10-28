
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
import '@/styles/pdt-form/index.css'
import { EditMainForm } from './edit-pdt-main-form';
import { useRouter } from 'next/router';
import { store } from '@/redux/store';
import { getModelDraftByName } from '@/utility/model-drafts';
import ModelDraftDialog from '../draft/model-draft-dialog';
import { getMongoTemplateByType } from '@/utility/templates';
import { useDirtyPath } from '@/utility/pdt-form/utils';
type PopStateInput = { url: string; as: string; options: { shallow?: boolean } };
export type MainFormHandle = { saveDraft: () => Promise<void> };
const EditModelPDT: React.FC = () => {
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
  const [draftCreated, setDraftCreated] = useState(false); 
  const [templateKey, setTemplateKey] = useState(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');
  const [propertyKeys, setPropertyKeys] = useState<string[]>([]);
  const [isDirty, setIsDirty]                 = useState(false);
  const [draftDialog, setDraftDialog]         = useState(false);
  const [pendingUrl, setPendingUrl]           = useState<string | null>(null);
  const [pendingIsPop, setPendingIsPop]       = useState(false);
  const [isResolvingMode, setIsResolvingMode] = useState(false);
  const [isUpdateMode, setIsUpdateMode]       = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSuccessfullyCreated, setIsSuccessfullyCreated] = useState(false);
  const [hasError, setHasError] = useState(false);
  const continueNavRef = useRef(false);
  const mainFormRef = useRef<MainFormHandle>(null);
  const { setBaseline, applyChange, hasChanges } = useDirtyPath(setIsDirty);
  const router = useRouter(); 
  let { productName, type,draft } = router.query as {
    productName: string,
    type: string,
    draft?: string
  };

  const encodedProductName = decodeURIComponent(productName);
  const [selectedProductName, setSelectedProductName] = useState(encodedProductName);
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

  const resolveDraftMode = useCallback(async () => {
    const name = getDefaultProductName(formData?.product_name ?? '').trim();
    if (!name) { setIsUpdateMode(false); return; }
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

  const handleFormDataChange = useCallback((updater: any) => {
    setFormData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;

      applyChange(prev, next); 
      if (hasError) {
        setHasError(false);
      }   
      return next;
    });
  }, [applyChange,hasError]);

  const fetchModelDraftData = async (draftName: string) => {
    try {

      setLoading(true);
      const response:any = await getModelDraftByName(draftName);

      if (response.success === true) {
        if(draftName) {
          const draftData = response.data;

          const template = response.data;
          const encodedTemplateId = btoa(draftData.type);
          setExpandedTemplateId(encodedTemplateId);
          await handleNodeSelect("modelObject", draftData);
        }
      }
    } catch (error) {

      showToast(toastRef, "error", "Error", "Failed to fetch draft");
    } finally {

      setLoading(false);
    }
  };
  const resetBaseline = useCallback((fd: Record<string, any>) => {
    setBaseline(fd);
    setIsDirty(false);
  }, [setBaseline]);

  const handleCancel = useCallback(() => {
    if (!hasChanges()) { 
      router.back();
      return;
    }
    setDraftDialog(true);
  }, [isDirty, router]);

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
            const encodedTemplateId = btoa(modelObject.type);
            setExpandedTemplateId(encodedTemplateId);
            handleNodeSelect("modelObject", modelObject);
          } else {
     
            showToast(toastRef, "error", "Error", "Model object not found");
            router.push("/asset-series");
          }
        }
      }
     } else if(type === "draft-edit" || draft === "true") {
  
      setIsDraftMode(true);
      fetchModelDraftData(encodedProductName);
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

   useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      if (continueNavRef.current) { continueNavRef.current = false; return; }
      if (isSuccessfullyCreated) return; 
      if (hasError) return;
      if (!isDirty) return; 
      if (url === router.asPath) return;
      const hasActualChanges = hasChanges();
      if (!hasActualChanges) return;
      setPendingUrl(url);
      setPendingIsPop(false);
      setIsResolvingMode(true);

      Promise.resolve()
        .then(() => resolveDraftMode())
        .finally(() => {
          setIsResolvingMode(false);
          setDraftDialog(true);
        });

      router.events.emit('routeChangeError');
      // Throwing a string keeps parity with your existing pattern
      throw 'Route change aborted by unsaved changes';
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if ( !hasChanges() ||(!isDirty || continueNavRef.current || isSuccessfullyCreated) )return;
      e.preventDefault();
      e.returnValue = '';
    };

    const popStateGuard = ({ as }: PopStateInput) => {
      if (continueNavRef.current) { continueNavRef.current = false; return true; }
      if (as === router.asPath) return true;

      if (hasChanges()&& isDirty && !isSuccessfullyCreated && !hasError) {
        setPendingUrl(as);
        setPendingIsPop(true);
        setIsResolvingMode(true);
        Promise.resolve()
          .then(() => resolveDraftMode())
          .finally(() => {
            setIsResolvingMode(false);
            setDraftDialog(true);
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
  }, [hasChanges, router, resolveDraftMode, isSuccessfullyCreated]);

  const goToPending = (as?: string | null) => {
    if (!as) return;
    continueNavRef.current = true;
    Promise.resolve().then(() => router.push(as));
  };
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
        } else {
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
        } else {
          router.back();           
      }
    }, [pendingUrl]);

  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
  ) => {
    try {
      setLoading(true);
      if (nodeType === 'template') {
        setTemplateKey(k => k + 1); 
        setSelectedTemplateName(
          data.title ?? data.title?.replace(' template', '') ?? ''
        );
        setSelectedTemplate(data);
        setExpandedTemplateId(data._id || data.id);

        const response = await getMongoTemplateByType(btoa(data._id || data.id));
        if(response && response.data) {
          const template = response.data;
          setModelObjecType(template.$id);
          setTemplateProperties(template.properties || {});
          setSchema(template || {});

          const assetCategoryType = template.title.replace(' template', '');
          setAssetCategory(assetCategoryType);
        }
        setFormData({});
        setSelectedDraft(null);
        setBaseline({});
        setIsDirty(false);
      }

      if (nodeType === 'modelObject') {
        const processedData = preprocessModelObjectData(data);

        setFormData(processedData);
        setBaseline(processedData);
        setIsDirty(false);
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
          setSchema(template || {});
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
    if(type === "model-edit") {
      dispatch(fetchTemplates());
      dispatch(fetchModelObjects());
    }
  }, [dispatch]);


  return (
    <div className="main_content_wrapper-pdt-form-model">
        <EditMainForm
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
          setIsDirty={setIsDirty}
          loading={loading}
          openDraftDialog={() => setDraftDialog(true)} 
          onCancel={handleCancel}
          resetBaseline={resetBaseline}
          setIsSuccessfullyCreated={setIsSuccessfullyCreated}
          setHasError={setHasError}
        />


          <ModelDraftDialog
            draftDialog={draftDialog}
            setDraftDialog={setDraftDialog}
            onSave={handleDialogSave}
            onCancel={handleDialogCancel}
            isUpdate={isUpdateMode || hasLocalModelDraftName()}
            isResolving={isResolvingMode}    
            productName={
              typeof formData?.product_name === 'string'
                ? formData.product_name
                : (Object.values(formData?.product_name ?? {}).find((x: any) => x?.default) as any)?.value || ''
            }
            formValues={formData}
            setDraftCreated={setDraftCreated}
            currentTemplateType={modelObjecType}
          />
    </div>
  );
};

export default EditModelPDT;
