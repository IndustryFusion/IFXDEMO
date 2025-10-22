
import React, { Dispatch, RefObject, SetStateAction, useState } from 'react';
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import { Toast } from 'primereact/toast';
import DarkStepper from './dark-stepper';                                
import type { SectionProps } from './types';
import { MachineModelSection } from './machine-model';
import { ConnectivitySection } from './connectivity-section';
import { OperationalSection } from './operational-section';
import LiveDataSection from './live-data-section';
import { RelationshipsSection } from './relationship-section';
import { ReviewSection } from './review-section';
import "@/styles/pdt-form/pdt-main-form.css"
import { Button } from 'primereact/button';
import { handleModelDraftSave, updateModelDraftById } from '@/utility/form-util';
import { fetchModelDrafts } from '@/redux/draft/modelDraftByCompanyIfricId';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import "../../styles/model-object.css";
import { Schema } from '@/interfaces/assetTypes';
import ViewLiveDataSection from './view-live-data-section';
import LoadingScreen from "@/components/loader/block-ui-loader";
import { useTranslation } from "next-i18next";
interface ViewMainFormProps{
    source: string;
    templates: any[];
    modelObjects: any[];
    schema: Schema;
    setSchema: any;
    formData: Record<string, any>;
    setFormData: Dispatch<SetStateAction<Record<string, any>>>;
    focusedFields: Record<string, boolean>;
    setFocusedFields: Dispatch<SetStateAction<Record<string, boolean>>>;
    fileUploadKey: number;
    setFileLoading: Dispatch<SetStateAction<any>>;
    fileLoading: any;
    API_URL: string;
    toast: RefObject<Toast>;
    assetCategory?: string;
    setAllComponentStatus: Dispatch<SetStateAction<Record<string, string>>>;
    isDraftMode: boolean;
    selectedDraft: any | null;
    modelObjecType: string;
    loading: boolean;
}
export const ViewMainForm: React.FC<ViewMainFormProps> = ({
  toast,
  templates,
  modelObjects,
  source,
  isDraftMode,
  selectedDraft,
  modelObjecType,
  loading,
  ...restProps
  
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { t } = useTranslation(["overview", "button"]);

  const steps = [
    { label: 'Model Info' },
    { label: 'Connectivity' },
    { label: 'Operating Conditions' },
    { label: 'Live data' },
    { label: 'Relationships' },
    { label: 'Summary' },
  ];
  const dispatch = useDispatch<AppDispatch>();
  const goPrev = () => setActiveIndex(i => (i > 0 ? i - 1 : i));
  const goNext = () => setActiveIndex(i => (i < steps.length - 1 ? i + 1 : i));
  const closeDialog = (_: boolean) => {};  

  const renderSection = () => {
    switch (activeIndex) {
      case 0:
        return <MachineModelSection {...restProps} toast={toast} templates={templates}/>;
      case 1:
        return <ConnectivitySection {...restProps} toast={toast} templates={templates}/>;
      case 2:
        return <OperationalSection {...restProps} toast={toast} templates={templates}/>;
      case 3:
        return <ViewLiveDataSection {...restProps} toast={toast} templates={templates} />;
      case 4:
        return <RelationshipsSection {...restProps} toast={toast} templates={templates}/>;
      case 5:
        return <ReviewSection {...restProps} toast={toast} templates={templates}/>;
      default:
        return null;
    }
  };
//   const handleSaveAndCloseDraft = async () => {
//     try {
//       if (selectedDraft) {
//         await updateModelDraftById(
//           selectedDraft._id,
//           {
//             ...selectedDraft,
//             properties: restProps.formData,
//             type: modelObjecType,
//             schema: restProps.schema,
//           },
//           toast
//         );
//       } else {
//         await handleModelDraftSave(
//           restProps.API_URL,
//           toast,
//           closeDialog,
//           restProps.formData,
//           setDraftCreated,
//           modelObjecType
//         );
//       }

//       dispatch(fetchModelDrafts({ toast }));

//       // router.push('/model-drafts-overview');
//     } catch (err: any) {
//       console.error(err);
//       toast.current?.show({
//         severity: 'error',
//         summary: 'Error',
//         detail: err?.response?.data?.message ?? 'Draft save failed',
//       });
//     }
//   };


  return (
    <>
      <div style={{height: '100%'}} className='content-container'>
          <Toast ref={toast} />
            <DarkStepper
              items={steps}
              activeIndex={activeIndex}
              onSelect={setActiveIndex}
            />
            {/* {activeIndex === 0 && (
              <div className="product-type-dropdown label-and-input-wrapper">
                <TemplateDropdown
                  templates={templates}
                  modelObjects={modelObjects}
                  onNodeSelect={onNodeSelect}
                  templateName=""
                  disableTemplateSelection={false}
                  onDraftSelect={onDraftSelect}
                  source={source}
                />
              </div>
            )} */}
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
              null
            )}
        </div>
    </>
  );
};
