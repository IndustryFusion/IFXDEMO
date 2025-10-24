
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Toast } from 'primereact/toast';
import type { AppDispatch, RootState } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import type { Asset, Schema } from '@/interfaces/assetTypes';
import { getModelDraftById, getTranslationValue, handleDraftSave, normalizeTranslations, updateDraftById } from '@/utility/form-util';
import { showToast } from '@/utility/toast';
import EditPDTMainForm from './pdt-edit-form';
import { useRouter } from 'next/router';
import { useToast } from '@/hooks/useToast';
import { getMongoTemplateByType, getAssetCreationCustomProperties } from '@/utility/templates';
import { getAssetById, getCompanyIfricId, updateProductDraftByName } from '@/utility/asset';
import { getAccessGroup } from "@/utility/indexed-db";
import { store } from '@/redux/store';
import { useDirtyPath } from '@/utility/pdt-form/utils'; 
import { extractFirstDraft, getAssetDraftByName, updateBodyProductDraft } from '@/utility/product-drafts';
import DraftDialog from '../draft-dialog';
type PopStateInput = { url: string; as: string; options: { shallow?: boolean } };
export const EditPDTForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const toastRef = useRef<Toast>(null);
  const router = useRouter();
  const { assetId, draft_name, draft } = router.query;
  const toast = useToast()
  const [asset, setAsset] = useState<Record<string, any>>({});
  const [assetType, setAssetType] = useState<string>();


  const templates       = useSelector((s: RootState) => s.templates.templates);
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
  const [isDraftMode,        setIsDraftMode]        = useState(false);
  const [draftCreated, setDraftCreated] = useState(false); 
  const [templateKey, setTemplateKey] = useState(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');
  const [isDirty, setIsDirty]                 = useState(false);
  const [draftDialog, setDraftDialog]         = useState(false);
  const [pendingUrl, setPendingUrl]           = useState<string | null>(null);
  const [pendingIsPop, setPendingIsPop]       = useState(false);
  const [isResolvingMode, setIsResolvingMode] = useState(false);
  const [isUpdateMode, setIsUpdateMode]       = useState(false);
  const [resolvedDraftId, setResolvedDraftId] = useState<string | null>(null);
  const continueNavRef = useRef(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSuccessfullyCreated, setIsSuccessfullyCreated] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { setBaseline, applyChange, hasChanges } = useDirtyPath(setIsDirty);
  /* ───────── handleNodeSelect ───────── */
  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    if (nodeType === 'template') {
      setTemplateKey(k => k + 1); 
      setSelectedTemplateName(
        templateData.title ?? templateData?.title?.replace(' template', '') ?? ''
      );
      setSelectedTemplate(data);
      setExpandedTemplateId(data._id || data.id);
      setModelObjecType(templateData.$id);
      setTemplateProperties(templateData.properties || {});
      setSchema(templateData || {});

      const assetCategoryType = templateData.title.replace(' template', '');
      setAssetCategory(assetCategoryType);
      setBaseline({});
      setFormData({});
      setSelectedDraft(null);
    }
    console.log("templateData",templateData)
    if (nodeType === 'modelObject' && templateData) {
      setTemplateKey(k => k + 1);
      const response = await getMongoTemplateByType(btoa(templateData.id));
      if(response && response.data) {
        const template = response.data;
        // Fill the form with the object’s actual data
        setFormData(data.properties || {});
        setModelObjecType(template.$id);
        const assetCategoryType = template.title.replace(' template', '');
        setAssetCategory(assetCategoryType);

        // Update form-rendering helpers
        setTemplateProperties(template.properties || {});
        setSchema(template || {});
    
        // Useful for headings / breadcrumbs in the UI
        setSelectedTemplateName(template.title?.replace(' template', '') ?? '');
        setExpandedTemplateId(template.$id);
      }
  
      // Clear any draft / template selection states
      setSelectedTemplate(null);
      setSelectedDraft(null);
      setSelectedModelObject(data);
      setBaseline(data.properties || {});
    
      return;
    }
  };

  const fetchAssetDraftData = async (draftName: string) => {
    try {
      setLoading(true);
      const companyIfricId = await getCompanyIfricId();
      if (!companyIfricId) {
        showToast(toastRef, "error", "Error", "Company Industry Fusion ID is missing.");
        return;
      }

      const response: any = await getAssetDraftByName(draftName);
      if (response.data.length) {
        const draftData = response.data[0];
        const transformedData = {
          ...(draftData.properties || {}),
          type: draftData.type || "",
          id: draftData._id || "",
          draft_name: draftData.draft_name || "",
          product_name: draftData.properties.product_name || ""
        };

        const formattedData = transformFormDataKeys(transformedData);
        setFormData(formattedData);
        setBaseline(formattedData);       
        setAsset(transformedData);
        if (draftData.type) {
          const templateId = btoa(draftData.type);
          setModelObjecType(templateId);
          const templateName = draftData.type.split("/").pop()?.toLowerCase() || "";
          setAssetType(templateName);
          setAssetCategory(draftData.properties?.asset_category || "");
          try {
            const templateResponse = await getMongoTemplateByType(templateId);
            if (templateResponse && templateResponse.data) {
              setSchema(templateResponse.data);
              setSelectedTemplateName(templateResponse.data.title?.replace(' template', '') ?? '');
            } else {
              showToast(toastRef, "error", "Error", "Failed to retrieve template format");
            }
          } catch (templateError) {
            showToast(toastRef, "error", "Error", "Draft is missing type information");
          }
        } else {
          showToast(toastRef, "error", "Error", t("asset:draftMissingType"));
        }
      } else {
        showToast(toastRef, "error", "Error", response.error || "No draft found with this name");
      }
    } catch (error) {
      showToast(toastRef, "error", "Error", "Failed to retrieve template format");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(draft && draft_name) {
      setIsDraftMode(true);
      fetchAssetDraftData(draft_name);
    } else if (assetId) {
      fetchData(assetId);
    } 
  }, [assetId, templates]);

  const fetchData = async (assetId: any) => {
    try {
      setLoading(true);
      if (assetId && templates.length) {
        const asset: Asset | any = await getAssetById(assetId);
        // setCurrentTemplateType(asset.type);
        setAsset(asset)
        if (asset) {
          const templateName = asset.type.split("/").pop().toLowerCase();
          setAssetType(templateName);
          setAssetCategory(asset.asset_category || "");
          const response = await getMongoTemplateByType(btoa(asset.type));
          if(response && response.data) {
            const template = response.data;
            let modifiedSchema = structuredClone(template);
            if (modifiedSchema.properties) {
              // product_name read-only
              modifiedSchema.properties.product_name = {
                ...modifiedSchema.properties.product_name,
                readOnly: true,
              };
            }
            
            const getAccessData = await getAccessGroup();
            const customProperties = await getAssetCreationCustomProperties(getAccessData.company_ifric_id, template.$id, asset.product_name);
            if(customProperties?.data.length) {
              const customPropsObj = JSON.parse(customProperties.data[0].properties);
              modifiedSchema = { ...modifiedSchema, properties: { ...modifiedSchema.properties, ...customPropsObj}};
            }
            setSchema(modifiedSchema);
            await handleNodeSelect('template', asset, modifiedSchema)
            const transformedData = transformFormDataKeys(asset, modifiedSchema);
            setFormData(transformedData);
            setAsset(asset);
            setBaseline(transformedData);  
          }
        }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: error.response?.data.message,
        });
      } else {
        toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Unable to fetch template",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const transformFormDataKeys = (data: Record<string, any>, schema?: Record<string, any>): Record<string, any> => {
    return Object.entries(data).reduce((acc, [key, value]) => {
      let newKey = key.startsWith('eclass#') ? key.replace('eclass#', 'eclass:') : key;
      if(schema?.properties[newKey]?.type === "arrayOfObject") {
        if(value && typeof value === "object" && !Array.isArray(value)) {
          const newObj = Object.entries(value).reduce((obj, [subKey, subValue]) => {
            const newKey = subKey.split("/").pop();
            obj[newKey] = subValue;
            return obj;
          }, {});
          acc[newKey] = [newObj];
        } else {
          for (let obj of value) {
            for (const key of Object.keys(obj)) {
              const newKey = key.split("/").pop();
              if (newKey !== key) {
                obj[newKey] = obj[key];
                delete obj[key];
              }
            }
          }
          acc[newKey] = value;
        }
      }
      else if (value && typeof value === 'object' && 'translations' in value) {
        let translations = {};
        
        if (Array.isArray(value.translations)) {
          translations = value.translations.reduce((tAcc: any, t: any) => {
            const language = t['https://industry-fusion.org/base/v0.1/language'];
            tAcc[language] = {
              value: t.value,
              default: t['https://industry-fusion.org/base/v0.1/default']
            };
            return tAcc;
          }, {});
          acc[newKey] = translations;
          acc[`${newKey}_translations`] = translations;
        } 
        // Handle object format translations
        else if (typeof value.translations === 'object') {
          const language = value.translations['https://industry-fusion.org/base/v0.1/language'] || 'english';
          translations = {
            [language]: {
              value: value.translations.value,
              default: value.translations['https://industry-fusion.org/base/v0.1/default'] || true
            }
          };
          acc[newKey] = translations;

          acc[`${newKey}_translations`] = translations;
        }
      }
  
      else if (value && typeof value === 'object' && 'english' in value) {
        acc[newKey] = value;
      }
      else if (value && typeof value === 'object' && typeof value.value === 'string') {
        acc[newKey] = {
          english: {
            value: value.value,
            default: true
          }
        };
      }
      else {
        acc[newKey] = value;
      }

      return acc;
    }, {});
  };


  const handleDraftSelect = async (draftId: string) => {
    try {
      const draft = await getModelDraftById(draftId);

      const response = await getMongoTemplateByType(btoa(draft.type));

      if(response && response.data) {
        const template = response.data;
        setFormData(draft.properties);
        setModelObjecType(draft.type);
        setAssetCategory(draft.type);
        setIsDraftMode(true);

        setSelectedDraft(draft);
        setExpandedTemplateId(draft.type);

        setTemplateProperties(template.properties || {});
        setSchema(template || {});
      } else {
        showToast(toastRef, 'error', 'Template Mismatch',
          "The draft's type doesn’t match any available template.");
      }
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

  const handleFormDataChange = useCallback((updater: any) => {
    setFormData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      applyChange(prev, next);
      if (hasError) {
        setHasError(false);
      }
      return next;
    });
  }, [applyChange, hasError]);

  // ⬇️ resolve whether we are updating an existing product draft
  const getDefaultProductName = (productName: Record<string, any> | string): string => {
    if (typeof productName === 'string') return productName;
    if (productName && typeof productName === 'object') {
      for (const lang in productName) {
        if ((productName as any)[lang]?.default === true) return (productName as any)[lang].value || '';
      }
    }
    return '';
  };

  const resolveDraftMode = useCallback(async () => {
    const name = getDefaultProductName(formData?.product_name ?? '').trim();
    if (!name) { setResolvedDraftId(null); setIsUpdateMode(false); return; }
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
    const t = setTimeout(() => resolveDraftMode(), 250);
    return () => clearTimeout(t);
  }, [draftDialog, formData?.product_name, resolveDraftMode]);


  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      if (continueNavRef.current) { continueNavRef.current = false; return; }
      if (isSuccessfullyCreated) return; 
      if (hasError) return;
      if (!hasChanges()) return; 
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
      throw 'Route change aborted by unsaved changes';
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!hasChanges() || continueNavRef.current || isSuccessfullyCreated ||hasError) return;
      e.preventDefault();
      e.returnValue = '';
    };

    const popStateGuard = ({ as, url }: PopStateInput) => {
      const nextAs = as || url;   // fallback for some browsers
      if (continueNavRef.current) { continueNavRef.current = false; return true; }
      if (nextAs === router.asPath) return true;

      if (hasChanges() && !isSuccessfullyCreated && !hasError) {      
        setPendingUrl(nextAs);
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


  const handleCancel = useCallback(() => {
    if (!hasChanges()) {
      router.back();
      return;
    }
    setDraftDialog(true);
  }, [hasChanges, router]);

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
        setIsSuccessfullyCreated(true);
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
        setIsSuccessfullyCreated(true);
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
      setHasError(true);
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
  }, [setBaseline]);


  const handleDialogCancel = useCallback(() => {
    setDraftDialog(false);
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
        <EditPDTMainForm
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
          selectedDraft={selectedDraft}
          modelObjecType={modelObjecType}
          setDraftCreated={setDraftCreated}
          asset={asset}
          isDirty={isDirty}
          setIsDirty={setIsDirty}
          loading={loading}
          openDraftDialog={() => setDraftDialog(true)}
          onCancel={handleCancel}             
          resetBaseline={resetBaseline}
          setIsSuccessfullyCreated={setIsSuccessfullyCreated}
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

export default EditPDTForm;
