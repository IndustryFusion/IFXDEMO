
import React, { useRef, useState } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from '../pdt-form/dark-stepper';                            
import type { SectionProps } from '../pdt-form/types';
import { ConnectivitySection } from './connectivity-section';
import LiveDataSection from './live-data-section';
import { ReviewSection } from './review-section';
import "@/styles/pdt-form/pdt-main-form.css"
import { Button } from 'primereact/button';
import { handleModelDraftSave, updateModelDraftById } from '@/utility/form-util';
import { fetchModelDrafts } from '@/redux/draft/modelDraftByCompanyIfricId';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { createModelObject } from "@/utility/asset";
import { getAccessGroup } from '@/utility/indexed-db';
import { ProductInfoSection } from './product-info';
import "@/styles/render-field/render-field.css";
const CreatePDTMainForm: React.FC<SectionProps> = ({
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
  ...restProps
  
}) => {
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
  const { formData,schema } = restProps;
  const tplRef = useRef<HTMLDivElement | null>(null);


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
        if (index === activeIndex && step.status === "Not Started" && index !== newIndex) {
          return { ...step, status: "Incomplete" };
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
        return <ConnectivitySection {...restProps} toast={toast} templates={templates}  source="fromPDT" />;

      case 2:
        return <LiveDataSection {...restProps} toast={toast} templates={templates}  source="fromPDT"  selectedModelObject={selectedModelObject}   />;
      case 3:
        return <ReviewSection {...restProps} toast={toast} templates={templates}/>;
      
      default:
        return null;
    }
  };
  const handleSaveAndCloseDraft = async () => {
    try {
      if (selectedDraft) {
        await updateModelDraftById(
          selectedDraft._id,
          {
            ...selectedDraft,
            properties: restProps.formData,
            type: modelObjecType,
            schema: restProps.schema,
          },
          toast
        );
      } else {
        await handleModelDraftSave(
          restProps.API_URL,
          toast,
          closeDialog,
          restProps.formData,
          setDraftCreated,
          modelObjecType
        );
      }

      dispatch(fetchModelDrafts({ toast }));

      // router.push('/model-drafts-overview');
    } catch (err: any) {
      console.error(err);
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: err?.response?.data?.message ?? 'Draft save failed',
      });
    }
  };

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

  const handlePDTModelSave = async () => {
    try {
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

      const product_name = getDefaultProductName(formData.product_name);

      if (!accessGroupData?.company_ifric_id) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: "Company IFRIC ID is missing. Please log in again."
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
          asset_status: "incomplete"
        },
      };

      const modelObjectResponse = await createModelObject(dataToSubmit);
      if (modelObjectResponse.status === 201) {
          toast.current?.show({
          severity: 'success',
          summary: 'Success',
          detail: 'PDT Model created successfully'
        });
      }
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'PDT Model save failed',
      });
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
            {activeIndex === 0 && (
              <div className="product-type-dropdown label-and-input-wrapper"  ref={tplRef} >
                <TemplateDropdown
                  templates={templates}
                  modelObjects={modelObjects}
                  onNodeSelect={onNodeSelect}
                  templateName={selectedTemplateName}  
                  disableTemplateSelection={false}
                  onDraftSelect={onDraftSelect}
                  source={source}
                />
              </div>
            )}
            {renderSection()}
        </div>
        <div className="flex justify-content-end align-items-center sticky_button_wrapper-pdt " style={{ borderTop: '1px solid #f3f3f5' }}>
          <Button
            className="global-button is-grey mr-2"
            type="button"
            onClick={handleSaveAndCloseDraft}
            disabled={!modelObjecType || Object.keys(restProps.formData).length === 0}
          >
            <img src="/button_icons/paint_brush.svg" width={18} height={18} alt="" />
            <div>Save&nbsp;and&nbsp;Close&nbsp;Draft</div>
          </Button>

          <Button type="button" disabled={activeIndex === 0} onClick={(e) => { e.preventDefault();  e.stopPropagation();  goPrev(); }}  className="global-button is-grey">
            <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>Back</div>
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
                <div>Next</div>
              </Button>
            ) : (
              <Button
                type="button"
                className="global-button"
                onClick={() => {
                  handlePDTModelSave()
                }}
              >
                <div>Create Process Data Twin</div>
              </Button>
            )}
        </div>
    </>
  );
};

export default CreatePDTMainForm;