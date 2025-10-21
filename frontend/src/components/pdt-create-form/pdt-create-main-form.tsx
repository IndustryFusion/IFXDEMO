
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Schema } from '@/interfaces/assetTypes';
import { getModelDraftById, getTranslationValue, handleDraftSave, normalizeTranslations, updateDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';
import CreatePDTMainForm from './pdt-create-form';
import DraftDialog from '../draft-dialog';
import { useRouter } from 'next/router';
import { store } from '@/redux/store';
import { extractFirstDraft, getAssetDraftByName, updateBodyProductDraft } from '@/utility/product-drafts';
import { getMongoTemplateByType, getAssetCreationCustomProperties } from "@/utility/templates";
import { getAccessGroup } from "@/utility/indexed-db";
import { updateProductDraftByName } from '@/utility/asset';
import { useDirtyPath } from '@/utility/pdt-form/utils';
export type CreatePDTMainFormHandle = { saveDraft: () => Promise<void> };
type PopStateInput = { url: string; as: string; options: { shallow?: boolean } };
export const CreatePDTForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);
   const router = useRouter();

  const templates       = useSelector((s: RootState) => s.templates.templates);
  const {modelObjects,status,error} = useSelector((s: RootState) => s.modelObjects);
  const [selectedModelObject, setSelectedModelObject] = useState<any | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [draftDialog, setDraftDialog] = useState(false);
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const [pendingIsPop, setPendingIsPop] = useState(false);
  const [isSuccessfullyCreated, setIsSuccessfullyCreated] = useState(false);
  const [preselectedProductName, setPreselectedProductName] = useState<string | null>(null);
  

  useEffect(() => {
    if (isSuccessfullyCreated) {
      setDraftDialog(false);
    }
  }, [isSuccessfullyCreated]);


  useEffect(() => {
    if (router.isReady && router.query.product_name) {
      const productName = router.query.product_name as string;
      setPreselectedProductName(productName);
    }
  }, [router.isReady, router.query.product_name]);
 
  const mainFormRef = useRef<CreatePDTMainFormHandle>(null);
  const continueNavRef = useRef(false);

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
  const [resolvedDraftId, setResolvedDraftId] = useState<string | null>(null);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [isResolvingMode, setIsResolvingMode] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { setBaseline, applyChange, hasChanges } = useDirtyPath(setIsDirty);

  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    try {
      setIsDraftMode(true);
      setLoading(true);

      if (nodeType === 'template') {
        setTemplateKey(k => k + 1); 
        setSelectedTemplate(data);
        setExpandedTemplateId(data._id || data.id);
        console.log("data._id || data.id ",btoa(data._id || data.id))
        let response = await getMongoTemplateByType(btoa(data._id || data.id));
        if(response && response.data) {
          const template = response.data;
          setSelectedTemplateName(template.title);
          setModelObjecType(template.parsedData.$id);
          setTemplateProperties(template.parsedData.properties || {});
          setSchema(template.parsedData || {});
          const assetCategoryType = template.parsedData.title.replace(' template', '');
          setAssetCategory(assetCategoryType);
        }  
        setSelectedDraft(null);
        setBaseline({});          
        setIsDirty(false);
        setFormData({});
      } 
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
          let response = await getMongoTemplateByType(btoa(templateData.id));
          if(response && response.data) {
            let template = response.data;
            const getAccessData = await getAccessGroup();
            if (!getAccessData) {
              throw new Error('User data not found');
            }
            const customProperties = await getAssetCreationCustomProperties(getAccessData.company_ifric_id, template.$id, data.product_name);
            if(customProperties?.data.length) {
              const customPropsObj = JSON.parse(customProperties.data[0].properties);
              template = { ...template, properties: { ...template.properties, ...customPropsObj}};
            }
            setModelObjecType(template.$id);
            setTemplateProperties(template.properties || {});
            setSchema(template || {});
            const assetCategoryType = template.title.replace(' template', '');
            setAssetCategory(assetCategoryType);
            
            // Useful for headings / breadcrumbs in the UI
            setSelectedTemplateName(data.product_name ?? "");
            setExpandedTemplateId(template.$id);
          }
          
        }
    
        // Clear any draft / template selection states
        setSelectedTemplate(null);
        setSelectedDraft(null);
        setSelectedModelObject(data);
        setBaseline(filteredData);
        setIsDirty(false); 
        return;
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        showToast(toastRef, 'error', 'Error', err.response.data.message);
      } else {
        showToast(toastRef, 'error', 'Error', 'Failed to fetch template');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDraftSelect = async (draft: Record<string,any>) => {
    try {
     setLoading(true);
      const response = await getMongoTemplateByType(btoa(draft.type));
      if(response && response.data) {
        let template = response.data;
        setTemplateProperties(template.properties || {});
        setSelectedTemplateName(draft.draft_name ?? '');
        setSchema(template || {});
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

  const resolveDraftMode = useCallback(async () => {
    const name = getDefaultProductName(formData?.product_name ?? '').trim();
    if (!name) {
      setResolvedDraftId(null);
      setIsUpdateMode(false);
      return;
    }
    try {
      setIsResolvingMode(true);
      const resp = await getAssetDraftByName(name);
      const draftObj = extractFirstDraft(resp);        
      const id = draftObj?._id || draftObj?.id || null;
      setResolvedDraftId(id);
      setIsUpdateMode(Boolean(id));
    } catch {
      setResolvedDraftId(null);
      setIsUpdateMode(false);
    } finally {
      setIsResolvingMode(false);
    }
  }, [formData?.product_name]);



  useEffect(() => {
    if (!draftDialog) return;
    const t = setTimeout(() => { resolveDraftMode(); }, 250);
    return () => clearTimeout(t);
  }, [draftDialog, formData?.product_name, resolveDraftMode]);

  useEffect(() => {
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);

  const handleFormDataChange = useCallback((updater: any) => {
    setFormData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      applyChange(prev, next);
      return next;
    });
  }, [applyChange]);


  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      if (continueNavRef.current) { continueNavRef.current = false; return; }
      if (isSuccessfullyCreated) return; // Allow navigation after successful creation
      if (!hasChanges()) return; // Allow navigation if no changes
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

  const getDefaultProductName = (productName: Record<string, any> | string): string => {
    if (typeof productName === 'string') return productName;
    if (productName && typeof productName === 'object') {
      for (const lang in productName) {
        if (productName[lang]?.default === true) return productName[lang].value || '';
      }
    }
    return '';
  };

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

    const name = getDefaultProductName(formData?.product_name ?? '').trim();
    if (!name) {
      showToast(toastRef, 'warn', 'Missing Product Name', 'Please enter a Product Name to save a draft.');
      return;
    }

    try {

      const draftNameInLS = (typeof window !== 'undefined') ? localStorage.getItem(PDT_DRAFT_NAME_KEY) : null;

      if (draftNameInLS) {
        const rawProps = updateBodyProductDraft(formData);
        const finalPropsData = normalizeTranslations(rawProps, getTranslationValue);
        const updateBody = { properties: finalPropsData };

        const upd = await updateProductDraftByName(draftNameInLS, updateBody);
        if (!upd?.success) throw new Error(upd?.error || 'Failed to update draft');

        showToast(toastRef, 'success', 'Draft Updated', 'Your draft was updated successfully.');
      } else {
        const res = await handleDraftSave(
          process.env.NEXT_PUBLIC_IFX_BACKEND_URL!,
          toastRef,
          formData,
          setDraftCreated,
          modelObjecType
        );
        const createdDraftName = res?.data?.data?.draft?.draft_name;
        if (createdDraftName && typeof window !== 'undefined') {
          localStorage.setItem(PDT_DRAFT_NAME_KEY, String(createdDraftName));
        }
        showToast(toastRef, 'success', 'Draft Created', 'Your draft was saved successfully.');
      }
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
    } catch (err: any) {
      const msg = axios.isAxiosError(err) ? (err.response?.data?.message ?? err.message) : 'Unable to save draft.';
      showToast(toastRef, 'error', 'Save failed', msg);
    }
  }, [
    formData,
    modelObjecType,
    schema,
    pendingIsPop,
    pendingUrl,
    router,
    hasChanges,
  ]);


  const resetBaseline = useCallback((fd: Record<string, any>) => {
    setBaseline(fd);
    setIsDirty(false);
  }, [setBaseline]);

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
  const PDT_DRAFT_NAME_KEY = 'pdt_draft_name';
  const hasLocalDraftName = () =>(typeof window !== 'undefined') && !!localStorage.getItem(PDT_DRAFT_NAME_KEY);

  return (
    <div className="main_content_wrapper-pdt-form-model">
        <CreatePDTMainForm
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
          allComponentStatus={allComponentStatus}
          setAllComponentStatus={setAllComponentStatus}
          templates={templates}
          modelObjects={modelObjects}
          selectedModelObject={selectedModelObject}
          onNodeSelect={handleNodeSelect}
          onDraftSelect={handleDraftSelect}
          source="productType"
          isDraftMode={isDraftMode}
          // selectedDraft={selectedDraft}
          modelObjecType={modelObjecType}
          setDraftCreated={setDraftCreated}
          isDirty={isDirty}
          setIsDirty={setIsDirty}
          loading={loading}
          openDraftDialog={() => setDraftDialog(true)}
          onCancel={handleCancel}                 
          resetBaseline={resetBaseline}
          setIsSuccessfullyCreated={setIsSuccessfullyCreated}
          preselectedProductName={preselectedProductName}
        />

        <DraftDialog
          draftDialog={draftDialog}
          setDraftDialog={setDraftDialog}
          formValues={formData}
          setDraftCreated={setDraftCreated}
          currentTemplateType={modelObjecType}
          onSave={handleDialogSave}
          onCancel={handleDialogCancel}
          isUpdate={hasLocalDraftName()}
          selectedDraftId={undefined}   
          isResolving={false}           
          productName={getDefaultProductName(formData?.product_name ?? '')}
        />
    </div>
  );
};

export default CreatePDTForm;
