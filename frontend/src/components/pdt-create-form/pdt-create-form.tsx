
import React, { useRef, useState, forwardRef, useImperativeHandle, useEffect } from 'react';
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
import { postAsset, updateProductDraftByName } from "@/utility/asset";
import { getAccessGroup } from '@/utility/indexed-db';
import { ProductInfoSection } from './product-info';
import "@/styles/render-field/render-field.css";
import moment from "moment";
import { fetchDrafts } from '@/redux/draft/assetDraftByCompanyIfricId';
import { extractFirstDraft, getAssetDraftByName, updateBodyProductDraft } from '@/utility/product-drafts';
import LoadingScreen from "@/components/loader/block-ui-loader";
import { updateAssetData } from '@/redux/asset/assetsSlice';
import { updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { useRouter } from 'next/navigation';
import LoadingCircle from "@/components/loader/dialog-loader";
import { useTranslation } from "next-i18next";

type ExtraProps = {
  isDirty: boolean;
  setIsDirty: (v: boolean) => void;
  openDraftDialog?: () => void;
  onCancel?: () => void;                                
  resetBaseline?: (fd: Record<string, any>) => void;
  setIsSuccessfullyCreated?: React.Dispatch<React.SetStateAction<boolean>>;
  preselectedProductName?: string | null;
 };

export type CreatePDTMainFormHandle = { saveDraft: () => Promise<void> };

const CreatePDTMainForm = forwardRef<CreatePDTMainFormHandle, SectionProps & ExtraProps>(({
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
  allComponentStatus,
  loading,
  setIsSuccessfullyCreated,
  preselectedProductName,
  ...restProps
  
}, ref) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const [steps, setSteps] = useState ([
    { label: 'Product Info', status: 'Not Started' },
    { label: 'Connectivity', status: 'Not Started' },
    { label: 'Live data', status: 'Not Started' },
    { label: 'Summary', status: 'Not Started' },
  ]);
  const dispatch = useDispatch<AppDispatch>();
  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));
  const closeDialog = (_: boolean) => {};  
  console.log("restProps",restProps)
  const { formData,schema } = restProps;
  const tplRef = useRef<HTMLDivElement | null>(null);
  const liveDataSectionRef = useRef<LiveDataSectionHandle>(null);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { t } = useTranslation("asset");

  const didAutoSelect = useRef(false);
  const onNodeSelectRef = useRef(onNodeSelect);
  useEffect(() => { onNodeSelectRef.current = onNodeSelect; }, [onNodeSelect]);

  const selectPreselectedModelObject = React.useCallback(() => {
    if (didAutoSelect.current) return;
    if (!preselectedProductName || !modelObjects?.length || !templates?.length) return;

    const match = modelObjects.find((m: any) => {
      const name = m?.properties?.product_name ?? m?.product_name;
      return typeof name === 'string' && name.trim() === preselectedProductName.trim();
    });
    if (!match) return;

    const tpl = templates.find((t: any) => t?.id === match?.type);
    onNodeSelectRef.current?.('modelObject', match, tpl);
    didAutoSelect.current = true;
  }, [preselectedProductName, modelObjects, templates]);

  useEffect(() => {
    selectPreselectedModelObject();
  }, [selectPreselectedModelObject]);


  console.log("formData",formData)
  const jumpToTemplateDropdown = React.useCallback(() => {
    setActiveIndex(0);
    setTimeout(() => {
      tplRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 0);
  }, []);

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
  

  const renderSection = () => {
    switch (activeIndex) {
      case 0:
        return <ProductInfoSection  {...restProps} toast={toast} templates={templates} jumpToTemplateDropdown={jumpToTemplateDropdown}/>;
     
      case 1:
        return <ConnectivitySection {...restProps} toast={toast} templates={templates}  source="fromPDT" selectedModelObject={selectedModelObject}/>;

      case 2:
        return <LiveDataSection ref={liveDataSectionRef} {...restProps} toast={toast} templates={templates}  source="fromPDT"  selectedModelObject={selectedModelObject}   />;
      case 3:
        return <ReviewSection {...restProps} toast={toast} templates={templates}/>;
      
      default:
        return null;
    }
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


  useImperativeHandle(ref, () => ({
    saveDraft: async () => {
      await handleSaveAndCloseDraft();
    }
  }));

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

  const handlePDTProductSave = async () => {
    try {
      setIsSubmitting(true);
      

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

      const product_name = getDefaultProductName(formData.product_name);

      if (!accessGroupData?.company_ifric_id) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "Company Industry Fusion ID is missing. Please log in again."
        });
        return;
      }

      if (!product_name) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: 'Product name is missing.'
        });
        return;
      }

      const assetCategoryType = schema.title;

      const transformedProperties = Object.entries(formData).reduce<Record<string, any>>((acc, [key, value]) => {
        let newKey = key;
        if (key.startsWith('eclass:') || key.startsWith('eclass#')) {
          newKey = `eclass:${key.split(/eclass[:#]/)[1]}`;
        }
        const hasTranslations = formData[`${key}_translations`];
        
        if (hasTranslations) {
          acc[newKey] = formData[`${key}_translations`];
        }
        else if (!key.endsWith('_translations') && key !== 'assetCertify') {
          acc[newKey] = value;
        }
        return acc;
      }, {});

      // check for formData changes for asset status
      let asset_status = 'incomplete';
      if(allComponentStatus) {
        const values = Object.values(allComponentStatus).includes('inComplete');
        if(!values && formData.product_image && selectedModelObject.properties.asset_status === 'complete') {
          asset_status = 'complete'
        }
      }
      
      const dataToSubmit = {
        type: modelObjecType,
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
          creation_date: moment().format("DD.MM.YYYY HH:mm:ss")
        },
      };

      const template_mongo_id = btoa(modelObjecType);

      const response = await postAsset(template_mongo_id, dataToSubmit);
      if (response?.data.status === 201) {
          toast.current?.show({
          severity: 'success',
          summary: 'Success',
          detail: 'PDT Product created successfully'
        });
        setIsSuccessfullyCreated?.(true);
        dispatch(updateAssetData([]));
        dispatch(updateAssetSeries([]));
        setTimeout(()=>{
          router.push("/asset-overview");
        },1000)
      }
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT Product save failed',
      });
    } finally {
      setIsSubmitting(false);
    }
  }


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
            {activeIndex === 0 && !preselectedProductName && (
              <div className="product-type-dropdown label-and-input-wrapper"  ref={tplRef} >
                <TemplateDropdown
                  templates={templates}
                  modelObjects={modelObjects}
                  onNodeSelect={onNodeSelect}
                  templateName={selectedTemplateName}  
                  disableTemplateSelection={false}
                  onDraftSelect={onDraftSelect || (() => {})}
                  source="fromCreateProductPage"
                  preselectedProductName={preselectedProductName}
                />
              </div>
            )}
            {loading ? <LoadingScreen /> : renderSection()}
        </div>
        <div className="flex justify-content-end align-items-center sticky_button_wrapper-pdt " style={{ borderTop: '1px solid #f3f3f5' }}>
          <Button
            className="global-button is-grey mr-2"
            type="button"
            onClick={handleSaveAndCloseDraft}
          >
            <img src="/button_icons/floppy-disk-black.svg" width={18} height={18} alt="" />
            <div>{t("create.save_draft")}</div>
          </Button>
          <Button
            className="global-button is-red"
            type="button"
            onClick={() => (restProps as any).onCancel?.()}  
          >
            <img src="/button_icons/close_icon_white.svg" width={18} height={18} alt="cancel" />
            <div>{t("create.cancel")}</div>
          </Button>
          <Button type="button" disabled={activeIndex === 0} onClick={(e) => { e.preventDefault();  e.stopPropagation();  goPrev(); }}  className="global-button is-grey">
            <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>{t("create.back")}</div>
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
                <div>{t("create.next")}</div>
              </Button>
            ) : (
              isSubmitting ? 
                <LoadingCircle />
              :
                <Button
                  type="button"
                  className="global-button"
                  onClick={() => {
                    handlePDTProductSave()
                  }}
                >
                  <div>{t("create.create_twin")}</div>
                </Button>
            )}
        </div>
    </>
  );
}
)

CreatePDTMainForm.displayName = 'CreatePDTMainForm';

export default CreatePDTMainForm;