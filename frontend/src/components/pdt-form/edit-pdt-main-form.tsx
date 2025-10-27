
import React, { forwardRef, useEffect, useImperativeHandle, useState, useRef } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from './dark-stepper';                                
import type { SectionProps } from './types';
import { MachineModelSection } from './machine-model';
import { ConnectivitySection } from './connectivity-section';
import { OperationalSection } from './operational-section';
import LiveDataSection, { LiveDataSectionHandle } from './live-data-section';
import { RelationshipsSection } from './relationship-section';
import { ReviewSection } from './review-section';
import "@/styles/pdt-form/pdt-main-form.css"
import { Button } from 'primereact/button';
import { getTranslationValue, handleModelDraftSave, normalizeTranslations, updateModelDraftById } from '@/utility/form-util';
import { fetchModelDrafts } from '@/redux/draft/modelDraftByCompanyIfricId';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import "../../styles/model-object.css";
import { getAccessGroup } from '@/utility/indexed-db';
import { useRouter } from 'next/router';
import { updateModelObject, getCompanyIfricId, updateModelDraftByName, updateProductByModel, createModelObject, generatePdtProductByModel } from "@/utility/asset";
import { fetchAssetSeriesAsync } from '@/redux/asset-series/assetSeriesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import { showToast } from '@/utility/toast';
import { getModelDraftByName } from '@/utility/model-drafts';
import Image from "next/image";
import LoadingScreen from "@/components/loader/block-ui-loader";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import LoadingCircle from "@/components/loader/dialog-loader";
import { useTranslation } from 'next-i18next';

export type EditMainFormHandle = { saveDraft: () => Promise<void> };
type ExtraProps = {
  isDirty: boolean;
  setIsDirty: (v: boolean) => void;
  openDraftDialog?: () => void;
  setIsSuccessfullyCreated?: React.Dispatch<React.SetStateAction<boolean>>;
  setHasError?: React.Dispatch<React.SetStateAction<boolean>>;
};

export const EditMainForm = forwardRef<EditMainFormHandle, SectionProps & ExtraProps>((props, ref) => {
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
    allComponentStatus,
    isDirty,
    setIsDirty,
    loading,
    setIsSuccessfullyCreated,
    setHasError,
    ...restProps
  } = props;
  const [activeIndex, setActiveIndex] = useState(0);

  const [steps, setSteps] = useState([
    { label: 'Model Info', status: 'Not Started' },
    { label: 'Connectivity', status: 'Not Started' },
    { label: 'Operating Parameters', status: 'Not Started' },
    { label: 'Live data', status: 'Not Started' },
    { label: 'Relationships', status: 'Not Started' },
    { label: 'Summary', status: 'Not Started' }
  ]);
  const dispatch = useDispatch<AppDispatch>();
  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));
  const closeDialog = (_: boolean) => {};  
  const { formData,schema } = restProps;
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { t } = useTranslation(['button', 'asset', 'navigation']);
  const liveDataSectionRef = useRef<LiveDataSectionHandle>(null);

  const renderSection = () => {
    switch (activeIndex) {
      case 0:
        return <MachineModelSection {...restProps} toast={toast} templates={templates}/>;
      case 1:
        return <ConnectivitySection {...restProps} toast={toast} templates={templates}/>;
      case 2:
        return <OperationalSection {...restProps} toast={toast} templates={templates}/>;
      case 3:
        return <LiveDataSection ref={liveDataSectionRef} {...restProps} toast={toast} templates={templates} />;
      case 4:
        return <RelationshipsSection {...restProps} toast={toast} templates={templates}/>;
      case 5:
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
          if(step.label === "Model Info" && allComponentStatus["Basic Info"] && allComponentStatus["Model Description"] && allComponentStatus["Resource and Documentation"]) {
            if(allComponentStatus["Basic Info"] === "inComplete" || allComponentStatus["Model Description"] === "inComplete" || allComponentStatus["Resource and Documentation"] === "inComplete") {
              newStep.status = "inComplete"
            } else {
              newStep.status = "complete"
            }
          }
          else if(step.label === "Connectivity" && allComponentStatus["Connectivity Setting"]) {
            if(allComponentStatus["Settings"] && allComponentStatus["Settings"] === "complete" && allComponentStatus["Connectivity Setting"] === "complete") {
              newStep.status = "complete"
            } else if(!allComponentStatus["Settings"] && allComponentStatus["Connectivity Setting"] === "complete") {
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
          } else if(step.label === "Relationships" && allComponentStatus["Relationships"]) {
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

    const sanitizeProperties = (props: Record<string, any> = {}) => {
      const ban = new Set(['metaData', 'meta_data', 'type', '_id', '__v']);
      return Object.fromEntries(Object.entries(props).filter(([k]) => !ban.has(k)));
    };

    const MODEL_DRAFT_NAME_KEY = 'model_pdt_draft_name';
    const setLS = (k: string, v: string) => { if (typeof window !== 'undefined') localStorage.setItem(k, v); };
    const getLS = (k: string) => (typeof window !== 'undefined' ? localStorage.getItem(k) : null);
    const removeLS = (k: string) => { if (typeof window !== 'undefined') localStorage.removeItem(k); };
    useEffect(() => {
      return () => {
        removeLS(MODEL_DRAFT_NAME_KEY);
      };
    }, []);

    const handleSaveAndCloseDraft = async () => {
      try {
        // Save any pending custom data from LiveDataSection
        if (liveDataSectionRef.current) {
          await liveDataSectionRef.current.saveCustomData();
        }
      
        const propsWithoutMeta = sanitizeProperties((restProps as any).formData);
        const normalizedProps  = normalizeTranslations(propsWithoutMeta, getTranslationValue);
  
        const draftNameInLS = getLS(MODEL_DRAFT_NAME_KEY);
  
        if (draftNameInLS) {
          const upd = await updateModelDraftByName(draftNameInLS, { properties: normalizedProps });
          if (!upd?.success) throw new Error('Failed to update model draft');
          showToast(toast, 'success', 'Success', 'Draft updated successfully');
        } else {
          const res = await handleModelDraftSave(
            (restProps as any).API_URL,
            toast,
            () => {},
            (restProps as any).formData,
            setDraftCreated,
            modelObjecType
          );
          const createdDraftName =  res?.data?.draft?.draft_name 
          if (createdDraftName) setLS(MODEL_DRAFT_NAME_KEY, String(createdDraftName));
          showToast(toast, 'success', 'Success', 'Draft created successfully');
        }
  
        dispatch(fetchModelDrafts({ toast }));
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

  const handlePDTModelSave = async () => {
    try {
      setIsSubmitting(true);
      
      // Save any pending custom data from LiveDataSection
      if (liveDataSectionRef.current) {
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

      let asset_status = 'incomplete';
      if(allComponentStatus) {
        const values = Object.values(allComponentStatus).includes('inComplete');
        if(!values && formData.product_image) {
          asset_status = 'complete'
        }
      }

      const assetCategoryType = schema.title;

      const dataToSubmit = {
        type: modelObjecType,
        company_id: accessGroupData?.company_ifric_id,
        user_email: accessGroupData?.user_email,
        import_mode: "MO",
        crud_mode: "CREATE",
        product_name: product_name.trim(),
        created_at: new Date(),
        properties: {
          ...processedFormData,
          asset_category: assetCategoryType,
          asset_status
        },
      };

      const modelObjectResponse = await createModelObject(dataToSubmit);
      if (modelObjectResponse.status === 201) {
        toast.current?.show({
          severity: 'success',
          summary: 'Success',
          detail: 'PDT Model created successfully'
        });
        setIsSuccessfullyCreated?.(true);
        await dispatch(fetchAssetSeriesAsync());
        await dispatch(fetchModelObjects());
        setTimeout(()=>{
          router.push("/asset-series");
        },1000)
      }
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT Model save failed',
      });
      setHasError?.(true);
    } finally {
      setIsSubmitting(false);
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

  const handlePDTModelUpdate = async () => {
      try {
        setIsSubmitting(true);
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
          if(!values && formData.product_image) {
            asset_status = 'complete'
          }
        }
  
        const assetCategoryType = schema.title;
  
        const dataToSubmit = {
          type: modelObjecType,
          company_ifric_id: accessGroupData?.company_ifric_id,
          user_email: accessGroupData?.user_email,
          import_mode: "MO",
          crud_mode: "update",
          product_name: product_name.trim(),
          created_at: new Date(),
          properties: {
            ...processedFormData,
            asset_category: assetCategoryType,
            asset_status
          },
        };

        let { productName } = router.query as {
          productName: string,
          type: string
        };
        console.log("productName ",productName)
        const modelObjectResponse = await updateModelObject(productName, dataToSubmit);
        console.log("modelObjectResponse ",modelObjectResponse);
        if (modelObjectResponse) {
          const updateProductData = {
            type: modelObjecType,
            templateId: modelObjecType,
            company_ifric_id: accessGroupData?.company_ifric_id,
            import_mode: "MO",
            crud_mode: "update",
            user_email: accessGroupData?.user_email,
            product_name: productName,
            updatedData: {
              ...processedFormData,
              asset_category: assetCategoryType,
              asset_status
            },
          };

          if(router.asPath.includes("generate-pdt")) {
            const productsUpdateResponse = await generatePdtProductByModel(updateProductData)
            if(productsUpdateResponse) {
              toast.current?.show({
                severity: 'success',
                summary: 'Success',
                detail: 'PDT Model Generated successfully'
              });
              setIsSuccessfullyCreated?.(true);
            }
          } else {
            const productsUpdateResponse = await updateProductByModel(updateProductData)
            if(productsUpdateResponse) {
              toast.current?.show({
                severity: 'success',
                summary: 'Success',
                detail: 'PDT Model updated successfully'
              });
              setIsSuccessfullyCreated?.(true);
            }
          }
            
          await dispatch(fetchAssetSeriesAsync());
          await dispatch(fetchModelObjects());
          await dispatch(updateAssetData([]));
          setTimeout(() =>{
            router.push("/asset-series");
          },2000)
        }
      } catch(error: any) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: error?.response?.data?.message ?? 'PDT Model save failed',
        });
        setHasError?.(true);
      } finally {
        setIsSubmitting(false);
      }
    }

  const updateModelDraft = async (draftName: string, formData: Record<string, any>) => {
    try {
      const companyIfricId = await getCompanyIfricId();
      if (!companyIfricId) {
        showToast(toast, "error", "Error", "Company Industry Fusion ID is missing.");
        return;
      }

      const { _id, draft_type, company_id, type, draft_name,company_ifric_id,created_at,__v,id,...cleanData} = formData
      const completeData = normalizeTranslations(cleanData, getTranslationValue);
      
      const response:any = await updateModelDraftByName(draftName as string, { company_ifric_id: companyIfricId, properties: completeData });
      if (response.success === true) {
        showToast(toast, "success", "Success", "Model Draft Updated Successfully")
        return {
          success:true
        }
      } else {
        throw new Error(response.error || "Failed to update model draft");
      }
    } catch (error: any) {
      showToast(toast, "error", "Error", error.message || "An unexpected error occurred");
      return false;
    } finally {
      // update draft redux 
      dispatch(fetchModelDrafts({ toast }));
    }
  };

  const handleUpdateDraft = async () => {
    try {
      const accessGroup = await getAccessGroup();
      if (!accessGroup?.access_group?.update) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "You don't have permission to create assets."
        });
        return;
      }

      // Flatten formData and remove unnecessary keys
      const submissionData = Object.entries(formData).reduce(
        (acc, [key, value]) => {
          if (value !== "" && value !== null && value !== undefined) {
            // Exclude nested properties
            if (key === "properties" && typeof value === "object") {
              Object.assign(acc, value); // Flatten the nested `properties`
            } else if (key !== "templateData") {
              acc[key] = value; // Add non-templateData fields
            }
          }
          return acc;
        },
        {} as Record<string, any>
      );
      let { productName } = router.query as {
        productName: string,
        type: string
      };
      const result = await updateModelDraft(productName, { ...submissionData });
      if (result && result.success) {
        setIsSuccessfullyCreated?.(true);
      }
    } catch(error: any) {
      toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: error?.response?.data?.message ?? 'Model Draft Update failed',
        });
    } finally {
      setTimeout(() =>{
        router.push("/asset-series");
      },2000)
    }
  }


  const PRODUCT_NAME_INPUT_ID = "product_name";
  const INVALID_CLASS = "input-invalid";

  const productNameInputElRef = React.useRef<HTMLInputElement | null>(null);
  const productNameListenerRef = React.useRef<((e: Event) => void) | null>(null);

  const showProductNameInvalidUI = () => {

    setActiveIndex(0);

    setTimeout(() => {
      const el = document.getElementById(PRODUCT_NAME_INPUT_ID) as HTMLInputElement | null;
      productNameInputElRef.current = el;
      if (!el) return;

      el.classList.add(INVALID_CLASS);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus?.();

      if (!productNameListenerRef.current) {
        productNameListenerRef.current = (e: Event) => {
          const target = e.target as HTMLInputElement;
          const val = target?.value?.trim();
          if (val) target.classList.remove(INVALID_CLASS);
          else target.classList.add(INVALID_CLASS);
        };
        el.addEventListener("input", productNameListenerRef.current);
        el.addEventListener("change", productNameListenerRef.current);
      }
    }, 0);
  };


  useEffect(() => {
    return () => {
      const el = productNameInputElRef.current;
      if (el && productNameListenerRef.current) {
        el.removeEventListener("input", productNameListenerRef.current);
        el.removeEventListener("change", productNameListenerRef.current);
        el.classList.remove(INVALID_CLASS);
      }
      productNameListenerRef.current = null;
    };
  }, []);


  const handleCreatePDTModelClick = () => {
    const name = getDefaultProductName(formData?.product_name);
    const empty = !name || String(name).trim() === "" || String(name).trim() === "NULL";

    if (empty) {
      toast.current?.show({
        severity: "error",
        summary: "Product Name Mandatory",
        detail: "Please enter a Product Name.",
      });
      showProductNameInvalidUI();   
      return;
    }

    handlePDTModelSave();
  };


  return (
    <>
      <div style={{height: '100%'}} className='content-container'>
          <Toast ref={toast} />
            <DarkStepper
              items={steps}
              activeIndex={activeIndex}
              onSelect={(idx) => handleStepSelect(idx)}
            />

            {loading ? <LoadingScreen /> : renderSection()}
        </div>
        <div className="flex justify-content-end align-items-center sticky_button_wrapper-pdt " style={{ borderTop: '1px solid #f3f3f5' }}>
          {!isDraftMode ? (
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
                <div>Cancel</div>
              </Button>
            </>

          ) : (
            <Button
              className="global-button"
              type="button"
              onClick={handleCreatePDTModelClick}  
            >
              <div>{t("button:create_PDT")}</div>
            </Button>
          )}
        
          <Button type="button" disabled={activeIndex === 0} onClick={goPrev}  className="global-button is-grey">
            <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>{t("button:back")}</div>
          </Button>

          {activeIndex < steps.length - 1 ? (
              <Button
                type="button"
                className="global-button"
                onClick={goNext}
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
                onClick={handleUpdateDraft}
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
                      handlePDTModelUpdate()
                    }}
                  >
                    <div>{ router.asPath.includes("generate-pdt") ? "Generate PDT Model" : "Update Process Data Twin" }</div>
                  </Button>
              )                     
            )}
        </div>
    </>
  );
})

EditMainForm.displayName = 'EditMainForm';