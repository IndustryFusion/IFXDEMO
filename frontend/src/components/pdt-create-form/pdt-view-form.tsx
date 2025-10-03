
import React, { useEffect, useRef, useState } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from '../pdt-form/dark-stepper';                            
import type { SectionProps } from '../pdt-form/types';
import { ConnectivitySection } from './connectivity-section';
import LiveDataSection from './view-live-data-section';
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
import ProductViewLiveDataSection from './view-live-data-section';
import LoadingScreen from "@/components/loader/block-ui-loader";
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

const ViewPDTMainForm: React.FC<SectionProps> = ({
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
  loading,
  ...restProps
  
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = [
    { label: 'Product Info' },
    { label: 'Connectivity' },
    { label: 'Live data' },
    { label: 'Summary' },
  ];
  const dispatch = useDispatch<AppDispatch>();
  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));
  const closeDialog = (_: boolean) => {};  
  const { formData,schema } = restProps;
  const tplRef = useRef<HTMLDivElement | null>(null);
  const { t } = useTranslation(['button']);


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

  return (
    <>
      <div style={{height: '100%'}} className='content-container'>
          <Toast ref={toast} />
            <DarkStepper
              items={steps}
              activeIndex={activeIndex}
              onSelect={setActiveIndex}
            />
            {loading ? <LoadingScreen /> : renderSection()}
        </div>
        <div className="flex justify-content-end align-items-center sticky_button_wrapper-pdt " style={{ borderTop: '1px solid #f3f3f5' }}>
          {/* <Button
            className="global-button is-grey mr-2"
            type="button"
            onClick={handleSaveAndCloseDraft}
            disabled={!modelObjecType || Object.keys(restProps.formData).length === 0}
          >
            <img src="/button_icons/paint_brush.svg" width={18} height={18} alt="" />
            <div>Save&nbsp;and&nbsp;Close&nbsp;Draft</div>
          </Button> */}

          <Button type="button" disabled={activeIndex === 0} onClick={(e) => { e.preventDefault();  e.stopPropagation();  goPrev(); }}  className="global-button is-grey">
            <img src="/button_icons/arrow-left-03.svg" width={18} height={18} alt="Preview icon" /><div>{t("button:back")}</div>
          </Button>

          {activeIndex < steps.length - 1 && (
              <Button
                type="button"
                className="global-button"
                onClick={(e) => { e.preventDefault();  e.stopPropagation();  goNext(); }}
              >
                <img
                  src="/button_icons/arrow-right-03.svg"
                  width={18}
                  height={18}
                  alt="Next icon"
                />
                <div>{t("button:next")}</div>
              </Button>
            )}
        </div>
    </>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['header', 'button', 'placeholder', 'asset', 'navigation'])),
    },
  };
}

export default ViewPDTMainForm;