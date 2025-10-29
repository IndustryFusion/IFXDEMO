
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from '../pdt-form/dark-stepper';                            
import type { SectionProps } from '../pdt-form/types';
import { ConnectivitySection } from './connectivity-section';
import LiveDataSection, { LiveDataSectionHandle } from './live-data-section';
import { ReviewSection } from './review-section';
import "@/styles/pdt-form/pdt-main-form.css"
import { Button } from 'primereact/button';
import { getTranslationValue, handleDraftSave, handleModelDraftSave, normalizeTranslations, updateDraftById, updateModelDraftById } from '@/utility/form-util';
import { fetchModelDrafts } from '@/redux/draft/modelDraftByCompanyIfricId';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { updateAssetById, generatePdt, postAsset } from "@/utility/asset";
import { getAccessGroup } from '@/utility/indexed-db';
import { ProductInfoSection } from './product-info';
import "@/styles/render-field/render-field.css";
import { useRouter } from 'next/router';
import axios from 'axios';
import { extractFirstDraft, getAssetDraftByName, updateBodyProductDraft } from '@/utility/product-drafts';
import { showToast } from '@/utility/toast';
import { fetchDrafts } from '@/redux/draft/assetDraftByCompanyIfricId';
import Image from "next/image";
import { updateProductDraftByName } from '@/utility/asset';
import LoadingScreen from "@/components/loader/block-ui-loader";
import LoadingCircle from "@/components/loader/dialog-loader";
import { updateAssetData } from '@/redux/asset/assetsSlice';
import { updateAssetSeries } from '@/redux/asset-series/assetSeriesSlice';
import moment from 'moment';
import { useTranslation } from 'next-i18next';
import { RelationshipsSection } from '../pdt-form/relationship-section';

type ExtraProps = {
  isDirty: boolean;
  setIsDirty: (v: boolean) => void;
  openDraftDialog?: () => void;
  onCancel?: () => void;                                
  resetBaseline?: (fd: Record<string, any>) => void;
  setIsSuccessfullyCreated?: React.Dispatch<React.SetStateAction<boolean>>;
};

export type EditPDTMainFormHandle = { saveDraft: () => Promise<void> };
const EditPDTMainForm = forwardRef<EditPDTMainFormHandle, SectionProps & ExtraProps>((props, ref) => {
  const {
    toast,
    templates,
    modelObjects,
    selectedTemplateName,
    onNodeSelect,
    onDraftSelect,
    source,
    isDraftMode,
    selectedDraft,
    modelObjecType,
    setDraftCreated,
    selectedModelObject,
    asset,
    allComponentStatus,
    isDirty,
    setIsDirty,
    loading,
    setIsSuccessfullyCreated,
    ...restProps
  } = props;
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const { tag }= router.query;
  const { assetId } = router.query;
  const [steps, setSteps] = useState ([
    { label: 'Product Info', status: 'Not Started' },
    { label: 'Connectivity', status: 'Not Started' },
    { label: 'Live data', status: 'Not Started' },
    ...(tag === "External" ? [{ label: 'Relationships', status: 'Not Started' }] : []),
    { label: 'Summary', status: 'Not Started' },
  ]);
  const dispatch = useDispatch<AppDispatch>();
  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));
  const closeDialog = (_: boolean) => {};  
  const { formData,schema } = restProps;
  const tplRef = useRef<HTMLDivElement | null>(null);
  const liveDataSectionRef = useRef<LiveDataSectionHandle>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { t } = useTranslation(['button','asset','navigation']);

  const jumpToTemplateDropdown = React.useCallback(() => {
    setActiveIndex(0);
    setTimeout(() => {
      tplRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 0);
  }, []);

  const renderSection = () => {
    switch (activeIndex) {
      case 0:
        return <ProductInfoSection  {...restProps} toast={toast} templates={templates} jumpToTemplateDropdown={jumpToTemplateDropdown}/>;
     
      case 1:
        return <ConnectivitySection {...restProps} toast={toast} templates={templates}  source="fromPDT" selectedModelObject={selectedModelObject} asset={asset}/>;

      case 2:
        return <LiveDataSection ref={liveDataSectionRef} {...restProps} toast={toast} templates={templates}  source="fromPDT"  selectedModelObject={selectedModelObject}   />;
      case 3 :
                  
       return  tag === "External" ? <RelationshipsSection {...restProps} toast={toast} templates={templates}/>
              :
            <ReviewSection {...restProps} toast={toast} templates={templates}/>
      case 4:
        return <ReviewSection {...restProps} toast={toast} templates={templates}/>;
      
      default:
        return null;
    }
  };

  const handleStepSelect = (newIndex: number) => {
    setSteps(prevSteps => {
      return prevSteps.map((step, index) => {
        if (index === activeIndex && index !== newIndex) {
          const newStep = {...step};
          if(step.label === "Product Info" && allComponentStatus["Product Info"]) {
            if(allComponentStatus["Product Info"] === "inComplete") {
              newStep.status = "inComplete"
            } else {
              newStep.status = "complete"
            }
          }
          else if(step.label === "Connectivity" && allComponentStatus["Connectivity Setting"]) {
            const settingKey = Object.keys(allComponentStatus).find(key => key.includes("Settings"));
            if(settingKey && allComponentStatus[settingKey] === "complete" && allComponentStatus["Connectivity Setting"] === "complete") {
              newStep.status = "complete"
            } else if(!settingKey && allComponentStatus["Connectivity Setting"] === "complete") {
              newStep.status = "complete"
            } else {
              newStep.status = "inComplete"
            }
          } else if(step.label === "Operating Parameters" && allComponentStatus["Operational Parameter"]) {
            if(allComponentStatus["Operational Parameter"] === "complete") {
              newStep.status = "complete"
            } else {
              newStep.status = "inComplete"
            }
          } else if(step.label === "Live data" && allComponentStatus["Live Data"]) {
            if(allComponentStatus["Live Data"] === "complete") {
              newStep.status = "complete"
            } else {
              newStep.status = "inComplete"
            }
          } else if(step.label === "Relationships" && allComponentStatus["Relationships"] && tag === "External") {
            if(allComponentStatus["Relationships"] === "complete") {
              newStep.status = "complete"
            } else {
              newStep.status = "inComplete"
            }
          } else if(step.label === "Summary" && allComponentStatus["Summary"]) {
            if(allComponentStatus["Summary"] === "complete") {
              newStep.status = "complete"
            } else {
              newStep.status = "inComplete"
            }
          }
          return newStep;
        }
        return step;
      });
    });
  
    setActiveIndex(newIndex);
  };

  const setLS = (k: string, v: string) => { if (typeof window !== 'undefined') localStorage.setItem(k, v); };
  const getLS = (k: string) => (typeof window !== 'undefined' ? localStorage.getItem(k) : null);


  const PDT_DRAFT_NAME_KEY = 'pdt_draft_name';

  useEffect(() => {
    return () => {
      clearAssetLocalStorage();
    };
  }, []);

  const clearAssetLocalStorage = () => {
    if (typeof window === "undefined") return;
    const keysToClear = [ PDT_DRAFT_NAME_KEY]; 
    Object.keys(localStorage)
      .filter((k) => keysToClear.some((p) => k.startsWith(p)))
      .forEach((k) => localStorage.removeItem(k));
  };

  const handleSaveAndCloseDraft = async () => {
     try {

       if (liveDataSectionRef.current?.saveCustomData) {
         await liveDataSectionRef.current.saveCustomData();
       }

       const productName = getDefaultProductName((restProps as any).formData?.product_name ?? '').trim();
       if (!productName) {
         toast.current?.show({
           severity: 'warn',
           summary: 'Missing Product Name',
           detail: 'Please enter a Product Name to save a draft.'
         });
         return;
       }
 
       const draftNameInLS = getLS(PDT_DRAFT_NAME_KEY);
 
       if (draftNameInLS) {
         const rawProps = updateBodyProductDraft((restProps as any).formData);
         const finalPropsData = normalizeTranslations(rawProps, getTranslationValue);
 
         const upd = await updateProductDraftByName(draftNameInLS, { properties: finalPropsData });
         if (!upd?.success) {
           throw new Error(upd?.error || 'Failed to update draft');
         }
 
         toast.current?.show({
           severity: 'success',
           summary: 'Success',
           detail: 'Draft updated successfully'
         });
       } else {
         const res = await handleDraftSave(
           (restProps as any).API_URL,
           toast,
           (restProps as any).formData,
           setDraftCreated,
           modelObjecType
         );
         const createdDraftName = res?.data?.draft?.draft_name;
         if (createdDraftName) setLS(PDT_DRAFT_NAME_KEY, String(createdDraftName));
         toast.current?.show({
           severity: 'success',
           summary: 'Success',
           detail: 'Draft created successfully'
         });
       }
 
       dispatch(fetchDrafts({ toast }));
       (restProps as any).resetBaseline?.((restProps as any).formData);
       (restProps as any).setIsDirty?.(false);
     } catch (err: any) {
       console.error(err);
       toast.current?.show({
         severity: 'error',
         summary: 'Error',
         detail: err?.response?.data?.message ?? 'Draft save failed',
       });
     }
   };

  useImperativeHandle(ref, () => ({ saveDraft: handleSaveAndCloseDraft }));

  const getDefaultProductName = (productName: Record<string, any> | string): string => {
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

  const handlePDTProductUpdate = async () => {
    try {
      setIsSubmitting(true);
      
      if (liveDataSectionRef.current?.saveCustomData) {
        await liveDataSectionRef.current.saveCustomData();
      }
      
      console.log("formData ",formData);
      const accessGroupData = await getAccessGroup();
      if (!accessGroupData?.access_group?.create) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "You don't have permission to create assets."
        });
        return;
      }

      if (!accessGroupData?.company_ifric_id) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "Company IFRIC ID is missing. Please log in again."
        });
        return;
      }

      // Preprocess formData to move translations into the main fields
      const processedFormData = Object.entries(formData).reduce(
        (acc, [key, value]) => {
          if (key.endsWith("_translations") && typeof value === "object") {
            const baseKey = key.replace("_translations", "");
            acc[baseKey] = value; 
          } else if (!key.endsWith("_translations")) {
            acc[key] = value; 
          }
          return acc;
        },
        {} as Record<string, any>
      );

      // check for formData changes for asset status
      let asset_status = 'incomplete';
      if(allComponentStatus) {
        const values = Object.values(allComponentStatus).includes('inComplete');
        if(!values && formData.product_image && selectedModelObject.properties.asset_status === 'complete') {
          asset_status = 'complete'
        }
      }

      const assetCategoryType = schema.title;
      let finalData: Record<string,any> = {
        ...formData,
      }
      delete finalData.type;
      delete finalData.id;
      const dataToSubmit = {
        company_ifric_id: accessGroupData?.company_ifric_id,
        user_email: accessGroupData?.user_email,
        import_mode: "Single",
        crud_mode: "update",
        created_at: new Date(),
        type: formData.type,
        updatedData: {
          ...finalData,
          asset_category: assetCategoryType,
          asset_status
        },
      };
      
      if(router.asPath.includes("generate-pdt")) {
        const generatePdtResponse = await generatePdt(typeof assetId  === "string"? assetId : "", dataToSubmit);
        if (generatePdtResponse) {
            toast.current?.show({
            severity: 'success',
            summary: 'Success',
            detail: 'PDT Generated Successfully'
          });
        }
      } else {
        const updateResponse = await updateAssetById(typeof assetId  === "string"? assetId : "", dataToSubmit);
        if (updateResponse) {
            toast.current?.show({
            severity: 'success',
            summary: 'Success',
            detail: 'Product Updated Successfully'
          });
          setIsSuccessfullyCreated?.(true);
        }
      }
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT product update failed',
      });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => {
        router.push("/asset-overview");
      }, 2000)
    }
  }

  const handlePDTDraftUpdate = async () => {
    try {

      if (liveDataSectionRef.current?.saveCustomData) {
        await liveDataSectionRef.current.saveCustomData();
      }
      
      const accessGroupData = await getAccessGroup();
      if (!accessGroupData?.access_group?.create) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "You don't have permission to create assets."
        });
        return;
      }

      if (!accessGroupData?.company_ifric_id) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "Company IFRIC ID is missing. Please log in again."
        });
        return;
      }
      
      const {type,id,created_at, draft_name,_id, draft_type, company_id,company_ifric_id,__v, ...dataWithoutMeta } = formData;
      const normalized = normalizeTranslations(dataWithoutMeta, getTranslationValue);
      const { batches: _dropBatches, ...normalizedNoBatches } = normalized;

      let asset_status = 'incomplete';
      if(allComponentStatus) {
        const values = Object.values(allComponentStatus).includes('inComplete');
        if(!values && formData.product_image && selectedModelObject.properties.asset_status === 'complete') {
          asset_status = 'complete'
        }
      }

      const completeData = {
        ...normalizedNoBatches,
        asset_status
      };
      const response:any = await updateProductDraftByName(draft_name as string, { company_ifric_id: accessGroupData?.company_ifric_id, properties: completeData });

      if (response.success===true) {
        toast.current?.show({ severity: "success", summary: "Success", detail: "Draft updated successfully" });
        dispatch(fetchDrafts({ toast }));
        setIsSuccessfullyCreated?.(true);
        return;
      } else {
        throw new Error(response.error || "Failed to update asset draft");
      }
    } catch(error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT draft update failed',
      });
    }
  }


  const SERIAL_INPUT_ID = "asset_serial_number";
  const INVALID_CLASS = "input-invalid";

  const serialInputElRef = useRef<HTMLInputElement | null>(null);
  const serialInputListenerRef = useRef<((e: Event) => void) | null>(null);

  const showSerialInvalidUI = () => {
    setActiveIndex(0); 
    setTimeout(() => {
      const el = document.getElementById(SERIAL_INPUT_ID) as HTMLInputElement | null;
      serialInputElRef.current = el;
      if (!el) return;

      el.classList.add(INVALID_CLASS);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus?.();


      if (!serialInputListenerRef.current) {
        serialInputListenerRef.current = (e: Event) => {
          const target = e.target as HTMLInputElement;
          const val = target?.value?.trim();
          if (val) target.classList.remove(INVALID_CLASS);
          else target.classList.add(INVALID_CLASS);
        };
        el.addEventListener("input", serialInputListenerRef.current);
        el.addEventListener("change", serialInputListenerRef.current);
      }
    }, 0);
  };


  useEffect(() => {
    return () => {
      const el = serialInputElRef.current;
      if (el && serialInputListenerRef.current) {
        el.removeEventListener("input", serialInputListenerRef.current);
        el.removeEventListener("change", serialInputListenerRef.current);
        el.classList.remove(INVALID_CLASS);
      }
      serialInputListenerRef.current = null;
    };
  }, []);

  const handlePDTProductSave = async () => {
    try {
      setIsSubmitting(true);
      
      if (liveDataSectionRef.current?.saveCustomData) {
        await liveDataSectionRef.current.saveCustomData();
      }
      
      const accessGroupData = await getAccessGroup();
      if (!accessGroupData?.access_group?.create) {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: "You don't have permission to create assets." });
        return;
      }

      const product_name = getDefaultProductName(formData?.product_name);
      if (!accessGroupData?.company_ifric_id) {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: "Company IFRIC ID is missing. Please log in again." });
        return;
      }
      if (!product_name) {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Product name is missing.' });
        return;
      }

      const assetCategoryType = schema?.title ?? '';

      const BAN_KEYS = new Set(['type', 'id', 'draft_name']);
      const transformedProperties = Object.entries(formData ?? {}).reduce<Record<string, any>>(
        (acc, [key, value]) => {
          let newKey = key;
          if (key.startsWith('eclass:') || key.startsWith('eclass#')) {
            newKey = `eclass:${key.split(/eclass[:#]/)[1]}`;
          }
          if (BAN_KEYS.has(key)) return acc;

          const hasTranslations = (formData as any)[`${key}_translations`];
          if (hasTranslations) {
            acc[newKey] = (formData as any)[`${key}_translations`];
          } else if (!key.endsWith('_translations') && key !== 'assetCertify') {
            acc[newKey] = value;
          }
          return acc;
        },
        {}
      );

      delete (transformedProperties as any).draft_name;
      delete (transformedProperties as any).id;
      delete (transformedProperties as any).type;

 
      let asset_status = 'incomplete';
      const hasIncomplete = Object.values(allComponentStatus ?? {}).includes('inComplete');
      console.log("allComponentStatus",allComponentStatus)
      if (!hasIncomplete && formData?.product_image) {
        asset_status = 'complete';
      }

      const dataToSubmit = {
        type: formData?.type,
        company_ifric_id: accessGroupData?.company_ifric_id,
        user_email: accessGroupData?.user_email,
        import_mode: "Single",
        crud_mode: "create",
        product_name: product_name.trim(),
        created_at: new Date(),
        properties: {
          ...transformedProperties,
          asset_category: assetCategoryType,
          asset_status,
          creation_date: moment().format("DD.MM.YYYY HH:mm:ss"),
        },
      };

      const template_mongo_id = modelObjecType;
      console.log("dataToSubmit", dataToSubmit);

      const response = await postAsset(template_mongo_id, dataToSubmit);
      if (response?.data.status === 201) {
        toast.current?.show({ severity: 'success', summary: 'Success', detail: 'PDT Product created successfully' });
        setIsSuccessfullyCreated?.(true);
        dispatch(updateAssetData([]));
        dispatch(updateAssetSeries([]));
        setTimeout(() => { router.push("/asset-overview"); }, 1000);
      }
    } catch (error: any) {
      console.log("error", error);
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT Product save failed',
      });
    } finally {
      setIsSubmitting(false);
    }
  };



  const handleCreatePDTClick = () => {
    const v = (restProps as any).formData?.asset_serial_number;

    if (v == null || String(v).trim() === "" || String(v).trim() === "NULL") {
      toast.current?.show({
        severity: "error",
        summary: "Serial Number Mandatory",
        detail: "Please enter a Serial Number.",
      });
      showSerialInvalidUI();  
      return;
    }

    handlePDTProductSave()
  };




  return (
    <>
      <div style={{height: '100%'}} className='content-container'>
          <Toast ref={toast} />
            <div className={`stepper_disable_wrapper ${selectedTemplateName ? '' : 'disable_stepper'}`}>
            <DarkStepper
              items={steps}
              activeIndex={activeIndex}
              onSelect={(idx) => handleStepSelect(idx)}
            />
            </div>
            {loading ? <LoadingScreen /> : renderSection()}
        </div>
        <div className="flex justify-content-end align-items-center sticky_button_wrapper-pdt " style={{ borderTop: '1px solid #f3f3f5' }}>
          {isDraftMode ? (
            <Button
              className="global-button"
              onClick={handleCreatePDTClick}
              type="button"
            >
              <div>{t("button:create_process_data_twin")}</div>
            </Button>
          ) : (
            <>
              <Button
                className="global-button is-grey mr-2"
                type="button"
                onClick={handleSaveAndCloseDraft}
            
              >
                <img src="/button_icons/floppy-disk-black.svg" width={18} height={18} alt="" />
                <div>{t("button:save_draft")}</div>
              </Button>
              <Button
                className="global-button is-red mr-2"
                type="button"
                onClick={() => (restProps as any).onCancel?.()}
              >
                <img src="/button_icons/close_icon_white.svg" width={18} height={18} alt="cancel" />
                <div>{t("button:cancel")}</div>
              </Button>
          </>
          )}

       
          <Button type="button" disabled={activeIndex === 0} onClick={(e) => { e.preventDefault();  e.stopPropagation();  goPrev(); }}  className="global-button is-grey">
            <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>{t("button:back")}</div>
          </Button>

          {activeIndex < steps.length - 1 ? (
              <Button
                type="button"
                className="global-button"
                onClick={(e) => { e.preventDefault();  e.stopPropagation();  goNext(); }}
                disabled={!selectedTemplateName}
              >
                <img
                  src="/button_icons/arrow-right-03.svg"
                  width={18}
                  height={18}
                  alt="Next icon"
                />
                <div>{t("button:next")}</div>
              </Button>
            ) : (
              isDraftMode ? 
              <Button
                onClick={handlePDTDraftUpdate}
                className="global-button is-grey"
              >
                <Image src="/button_icons/floppy-disk-black.svg" width={18} height={18} alt="Preview icon" />
                <div>{t("button:update_draft")}</div>
              </Button>     
              :
              (
                isSubmitting ? 
                  <LoadingCircle />
                :
                <Button
                  type="button"
                  className="global-button"
                  onClick={() => {
                    handlePDTProductUpdate()
                  }}
                >
                  <div>{router.asPath.includes("generate-pdt") ? "Generate PDT" : "Update Product"}</div>
                </Button>
              )
            )}
        </div>
    </>
  );
});

EditPDTMainForm.displayName = 'EditPDTMainForm';

export default EditPDTMainForm;