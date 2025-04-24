// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//  http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//
import React, { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Toast } from 'primereact/toast';
import { useRouter } from 'next/router';
import { BlockUI } from 'primereact/blockui';
import Footer from '@/components/footer';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import TemplateSidebar from '@/components/template-side-bar/templates';
import { RootState, AppDispatch } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import Sidebar from '@/components/sidebar';
import Navbar from '@/components/navbar';
import { handleSubmit, handleReset, updateDraftById, handleDraftSave, deleteDraftById } from '@/utility/form-util';
import * as dotenv from 'dotenv';
import RenderField from '@/components/render-field/render-asset-fields';
import { FileLoadingState, Property, Schema } from '@/interfaces/assetTypes';
import { ListBox } from 'primereact/listbox';
import '@/styles/create-form.css'; 
import DraftDialog from '@/components/draft-dialog';
import RenderCard from '@/components/render-field/render-card';
import SwitchElement from '@/components/form-fields/custom-switch';
import ContextMenuElement from '@/components/form-fields/context-menu';
import DraftNameEditor from '@/components/form-fields/draft-name-editor';
import ToggleSidebar from '@/components/toggle-side-bar-asset';
import { showToast } from '@/utility/toast';
import axios from 'axios';

dotenv.config();
const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || '';

const CreateAssetForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector((state: RootState) => state.templates.templates);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const router = useRouter();
  const [focusedFields, setFocusedFields] = useState<{ [key: string]: boolean }>({});
  const [filterOptions, setFilterOptions] = useState<any[]>([]);
  const [uploadedFileKeys, setUploadedFileKeys] = useState<string[]>([]);
  const [fileUploadKey, setFileUploadKey] = useState(0);
  const [fileLoading, setFileLoading] = useState<FileLoadingState>({});
  const toast = useRef<Toast>(null);
  const [assetCategory, setAssetCategory] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [currentTemplateType, setCurrentTemplateType] = useState<string | null>(null);
  const { t } = useTranslation(['button', 'asset']);
  const [draftDialog, setDraftDialog] = useState(false);
  const [draftCreated, setDraftCreated] = useState(false);
  const [selectedNode, setSelectedNode] = useState<{ type: 'template' | 'modelObject'; data: any } | null>(null);
  const [submitFlag, setSubmitFlag] = useState(false);
  const [templateSelected, setTemplateSelected] = useState(false)
  const [isDraftMode, setIsDraftMode] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [showDrafts, setShowDrafts] = useState(true);
  const [selectedDraft, setSelectedDraft] = useState<any>(null);

  useEffect(() => {
    try{
      dispatch(fetchTemplates());
    } catch(error: any) {
      console.error(error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message );
      } else {
        showToast(toast, "error", "Error", error.message || "Failed to fetch templates" );
      }
    }
  }, [dispatch]);

  useEffect(() => {
    if (templates.length > 0) {
      if (!currentTemplateType) {
        const firstTemplate = templates[0];
        setCurrentTemplateType(firstTemplate.parsedData.$id);
        setTemplateData(firstTemplate);
      }
    }
  }, [templates]);

  console.log("formData here", formData);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handleRouteChange = (url: string) => {
      if (hasUnsavedChanges() && !isNavigating) {
        router.events.emit('routeChangeError');
        handleUnsavedChanges(url);
        throw 'Route change aborted';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    router.events.on('routeChangeStart', handleRouteChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      router.events.off('routeChangeStart', handleRouteChange);
    };
  }, [formData, isDraftMode, draftCreated, isNavigating]);

  const handleUnsavedChanges = async (destinationUrl: string) => {
    if (isDraftMode && selectedDraft) {
      const updatedData = {
        ...selectedDraft,
        properties: formData,
        type: currentTemplateType,
        schema: schema
      };
      await updateDraftById(selectedDraft._id, updatedData, toast);
      proceedWithNavigation(destinationUrl);
    } else if (!isDraftMode) {
      setDraftDialog(true);
      setPendingNavigation(destinationUrl);
    }
  };

  const hasUnsavedChanges = () => {
    return (
      templateSelected &&
      !submitFlag &&
      !draftCreated &&
      Object.values(formData).some(value => value != null && value !== '')
    );
  };

const proceedWithNavigation = (url: string) => {
  setIsNavigating(true);
  router.push(url).then(() => {
    setIsNavigating(false);
    setPendingNavigation(null);
  });
};

const handleDraftDialogClose = () => {
  setDraftDialog(false);
  if (pendingNavigation) {
    proceedWithNavigation(pendingNavigation);
  }
  setPendingNavigation(null);
};

const handleDraftUpdate = async () => {
  if (selectedDraft) {
    try {
      const updatedData = {
        ...selectedDraft,
        properties: formData,
        type: currentTemplateType,
        schema: schema
      };
      await updateDraftById(selectedDraft._id, updatedData, toast);
      setDraftDialog(false);
      setDraftCreated(true);
      if (toast.current) {
        toast.current.show({
          severity: 'success',
          summary: 'Success',
          detail: 'Draft updated successfully'
        });
      }
      if (pendingNavigation) {
        proceedWithNavigation(pendingNavigation);
      }
    } catch (error) {
        console.error("Error updating draft:", error);
        if (axios.isAxiosError(error)) {
          showToast(toast, 'error','Error', error.response?.data.message);
        } else {
          showToast(toast, 'error', 'Error', 'Error fetching template');
        }
    }
  }
};

const handleDraftCancel = () => {
  setDraftCreated(true);
  handleDraftDialogClose();
  if (pendingNavigation) {
    proceedWithNavigation(pendingNavigation);
  }
};
  const setTemplateData = (template: any) => {
    if (template.parsedData) {
      setAssetCategory(template.parsedData.title.replace('template', '').trim());
      setSchema(template.parsedData);
      setFormData({
        type: template.parsedData.type,
        title: template.parsedData.title,
        description: template.parsedData.description,
      });
      updateFilterOptions(template.parsedData.properties);
    } else {
      setAssetCategory(template.title.replace('template', '').trim());
      setSchema(null);
      setFormData({
        type: template.id,
        title: template.title,
        description: template.description,
      });
      setFilterOptions([]);
    }
    setLoading(false);
  };

  const updateFilterOptions = (properties: any) => {
    const hasRelations: string[] = Object.values(properties || {})
      .filter(
        (property: any) =>
          typeof property === 'object' &&
          property !== null &&
          property.hasOwnProperty('relationship') &&
          typeof property.relationship === 'string'
      )
      .map((property: any) => property.relationship)
      .flat();

    const newFilterOptions = hasRelations.map((relation) => ({
      label: relation.replace('https://industry-fusion.org/base/v0.1/', ''),
      value: relation,
    }));

    setFilterOptions(newFilterOptions);
  };

  const filterOutImageFields = (keys: string[]) => {
    return keys.filter(key => {
      const property = schema?.properties[key];
      // Only filter out Product Image/Icon from regular fields
      return !(
        property?.type === 'object' && 
        property?.contentMediaType?.startsWith('image/') &&
        (property.title === 'Product Image' || 
         property.title === 'Product Icon' ||
         key === 'productImage' ||
         key === 'productIcon')
      );
    });
  };


  if (!schema) return <div>Loading...</div>;

  const renderCard = (title: string, keys: string[]) => {
    const filteredKeys = filterOutImageFields(keys);
    return (
        <RenderCard
          title={title}
          keys={filteredKeys}
          schema={schema}
          formData={formData}
          setFormData={setFormData}
          focusedFields={focusedFields}
          setFocusedFields={setFocusedFields}
          fileUploadKey={fileUploadKey}
          setFileLoading={setFileLoading}
          fileLoading={fileLoading}
          API_URL={API_URL}
          toast={toast}
          assetCategory={assetCategory}
        />
    );
  };


  const iffIdentifications = Object.keys(schema.properties).filter(
    (key) =>
      schema.properties[key].segment === 'identification' &&
      !key.startsWith('eclass') &&
      schema.properties[key].readOnly != true
  );

  const iffDocumentations = Object.keys(schema.properties).filter(
    (key) =>
      schema.properties[key].segment === 'documentation' &&
      !key.startsWith('eclass') &&
      schema.properties[key].readOnly != true
  );

  const parameterKeys = Object.keys(schema.properties).filter(
    (key) =>
      schema.properties[key].segment === 'parameter' &&
      !key.startsWith('eclass') &&
      schema.properties[key].readOnly != true
  );

  const eclassKeys = Object.keys(schema.properties).filter((key) => key.startsWith('eclass') && schema.properties[key].readOnly != true);

  const realtimeKeys = Object.keys(schema.properties).filter(
    (key) => schema.properties[key].segment === 'realtime' && !key.startsWith('eclass')
  );

  const renderRealtimeData = () => {
    return (
      <div className='p-field col-8 mt-3 flex flex-column'>
        <label className='realtime-label'>{t('asset:realtimeData')}</label>
        <ListBox
          options={realtimeKeys.map((key) => ({
            label: `${schema.properties[key].title}: ${formData[key] || 'N/A'} ${schema.properties[key].unit || ''}`,
            value: key,
          }))}
          className='mt-2 p-inputtext-lg create-asset-list-box'
        />
      </div>
    );
  };

  const getAllImageFields = () => {
    const allImageFields: Array<{key: string, section: string}> = [];
    
    if (schema?.properties) {
      [
        { keys: iffIdentifications, section: 'IFF Identifications' },
        { keys: iffDocumentations, section: 'IFF Documentations' },
        { keys: parameterKeys, section: 'IFF Parameter Fields' },
        { keys: eclassKeys, section: 'ECLASS Fields' }
      ].forEach(({ keys, section }) => {
        keys.forEach(key => {
          if (
            schema.properties[key]?.type === 'object' && 
            schema.properties[key]?.contentMediaType?.startsWith('image/') &&
            (schema.properties[key].title === 'Product Image' || 
             schema.properties[key].title === 'Product Icon' ||
             key === 'productImage' ||
             key === 'productIcon')
          ) {
            allImageFields.push({ key, section });
          }
        });
      });
    }
    return allImageFields;
  };
    
   const imageFields = getAllImageFields();


const handleTemplateSelect = (nodeType: 'template', data: any) => {
  setSelectedNode({ type: nodeType, data });
  setCurrentTemplateType(data.$id);
  setTemplateData(data);
  const templateTitle = data.title || '';
  setAssetCategory(templateTitle.replace('template', '').trim());
  setSchema(data.parsedData || null);
  updateFilterOptions(data.parsedData?.properties || {});
  setTemplateSelected(true)
  setFormData({});
};
console.log("")
  const renderSwitchElement = () => (
    <div className="product_switch_group">
      <SwitchElement 
        checked={isDraftMode}
        onChange={(e) => {
          console.log('Draft Mode Toggle:', {
            previousState: isDraftMode,
            newValue: e.value,
            timestamp: new Date().toISOString()
          });
          setIsDraftMode(e.value);
        }}
      />
      <div>Draft</div>
    </div>
  );
  const handleDraftNameChange = async (newName:string) => {
    if (selectedDraft && newName !== draftName) {
      const updatedData = {
        ...selectedDraft,
        draft_name: newName,
      };
      try {
        await updateDraftById(selectedDraft._id, updatedData, toast);
        setDraftName(newName);
      } catch (error) {
        console.error("Failed to update draft name:", error);
      }
    }
  };
const onDraftSelect = (draft: any) => {
  setSelectedDraft(draft);
  setFormData(draft.properties || {});
  setDraftName(draft.draft_name || '');
  
  // If the draft has a schema, use it; otherwise, fall back to the template's schema
  if (draft.schema) {
    setSchema(draft.schema);
    setAssetCategory(draft.schema.title?.replace('template', '').trim() || '');
  }
  
  setCurrentTemplateType(draft.type);
  setTemplateSelected(true);
};

  return (
    <BlockUI blocked={loading}>
      <Toast ref={toast} />
      <div className="flex">
          <Sidebar />
        <div className="create-container">
          <Navbar navHeader={t('asset:createAsset')} />
          <div className='container-fluid create-asset-form-container d-flex'>
            <div className='template-sidebar'>
              <ToggleSidebar
                  showDrafts={showDrafts}
                  setShowDrafts={setShowDrafts}
                  templates={templates}
                  onNodeSelect={handleTemplateSelect}
                  onDraftSelect={onDraftSelect}       
                  onDraftDelete={(draftId) => console.log("Draft Deleted:", draftId)}
                  onCreateNewDraft={() => console.log("Create New Draft")}
                  selectedDraftName={selectedNode?.data?.draft_name}
                  />
            </div>
            <div className='form-container col-9'>
              {selectedNode ? (
                <>
                  <div className="form-header-wrapper">
                    <h5 className='template-form-heading' >
                      {selectedNode?.type === 'template'
                        ? `${assetCategory} Template`
                        : `${assetCategory} Template - Model Object: ${formData.product_name || ''}`}
                    </h5>
                    <div className="product_actions_wrapper">
                       <DraftNameEditor 
                        draftName={draftName}
                        onDraftNameChange={handleDraftNameChange}
                        visible={!!selectedDraft}  
                      />
                      {renderSwitchElement()}
                      <ContextMenuElement
                        onCreateNewDraft={() => handleDraftSave(
                          API_URL,
                          toast,
                          formData,
                          setDraftCreated,
                          currentTemplateType 
                          )}
                          onDeleteDraft={() => selectedDraft && deleteDraftById(selectedDraft._id,toast)}
                          isDraftSelected={!!selectedDraft} 
                        />
                    </div>
                  </div>
                  <div className='mb-5'>
                    <form
                      onSubmit={(e) =>
                      {
                        setSubmitFlag(true)
                        handleSubmit(
                          e,
                          formData,
                          toast,
                          router,
                          API_URL,
                          currentTemplateType,
                          assetCategory,
                          selectedNode.data.id
                        )
                      }
                       
                      }
                    >
                     <div className="custom-form-layout">
                        {/* Left Side - Image Fields */}
                        {imageFields.length > 0 && (
                          <div className="custom-images-sidebar">
                            {imageFields.map(({ key }) => (
                              <div key={key} className="custom-image-container">
                                <RenderField
                                  fieldKey={key}
                                  property={schema.properties[key]}
                                  formData={formData}
                                  setFormData={setFormData}
                                  focusedFields={focusedFields}
                                  setFocusedFields={setFocusedFields}
                                  fileUploadKey={fileUploadKey}
                                  setFileLoading={setFileLoading}
                                  fileLoading={fileLoading}
                                  API_URL={API_URL}
                                  toast={toast}
                                  schema={schema}
                                  assetCategory={assetCategory}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Right Side - Input Fields */}
                        <div className={`custom-cards-container ${!imageFields.length ? 'full-width' : ''}`}>
                        {renderCard('IFF Identifications', iffIdentifications)}
                        {renderCard('IFF Documentations', iffDocumentations)}
                        {renderCard('IFF Parameter Fields', parameterKeys)}
                        {renderCard('EClass Fields', eclassKeys)}

                        <div className='p-field col-8 mt-3 flex flex-column'>
                          <label className='create-relation-label'>{t('asset:relations')}</label>
                          {filterOptions.length === 0 ? (
                            <label style={{ fontSize: '15px', marginTop: '10px' }}>
                              {t('asset:noRelation')}
                            </label>
                          ) : (
                            <label style={{ fontSize: '15px', marginTop: '10px' }}>
                              {t('asset:addRelation')}
                            </label>
                          )}
                          <ListBox options={filterOptions} optionLabel='label' className='mt-2 p-inputtext-lg create-asset-list-box' />
                        </div>
                   
                      <div >{renderRealtimeData()}</div>
                      </div>
                      </div>


                    
                       
                      <div className='form-btn-container mb-6 flex justify-content-end align-items-center'>
                        <Button
                          label={t('button:cancel')}
                          severity='danger'
                          outlined
                          className='mr-2'
                          type='button'
                          onClick={(e) => router.push("/asset-overview")}
                        />
                        <Button
                          severity='secondary'
                          text
                          raised
                          label={t('button:reset')}
                          className='mr-2 reset-btn'
                          type='button'
                          onClick={(e) => handleReset(e, formData, setFormData, schema, uploadedFileKeys, setFileUploadKey, toast)}
                        />
                        <Button label={t('button:submit')} type='submit' className='border-none ml-2 mr-2' />
                      </div>
                    </form>
                  </div>
                </>
              ) : (
                <div>Please select a template or model object from the sidebar.</div>
              )}
            </div>
          </div>
        </div>
      {!isDraftMode && (
        <DraftDialog
          draftDialog={draftDialog}
          setDraftDialog={setDraftDialog}
          formValues={formData}
          setDraftCreated={setDraftCreated}
          currentTemplateType={currentTemplateType}
          selectedDraftId={selectedDraft?._id}
          onSave={handleDraftUpdate}
          onCancel={handleDraftCancel}
        />
      )}
      </div>
      <Footer />
    </BlockUI>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['header', 'button', 'placeholder', 'asset', 'navigation'])),
    },
  };
}

export default CreateAssetForm;
