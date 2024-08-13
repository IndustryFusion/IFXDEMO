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
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import TemplateSidebar from '@/components/template-side-bar/template-model-object-tree';
import { RootState, AppDispatch } from '@/redux/store';
import { fetchTemplates } from '@/redux/templates/templatesSlice';
import Sidebar from '@/components/sidebar';
import Navbar from '@/components/navbar';
import { handleSubmit, handleReset } from '@/utility/form-util';
import * as dotenv from 'dotenv';
import RenderField from '@/components/render-field/render-asset-fields';
import { FileLoadingState, Property, Schema } from '@/interfaces/assetTypes';
import { ListBox } from 'primereact/listbox';
import '@/styles/create-form.css'; 
dotenv.config();
const API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL || '';

const CreateAssetForm: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const templates = useSelector((state: RootState) => state.templates.templates);
  const modelObjects = useSelector((state: RootState) => state.modelObjects.modelObjects);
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
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [currentTemplateID, setCurrentTemplateID] = useState<string | null>(null);
  const [validateAsset, setValidateAsset] = useState({
    product_name: false,
    asset_manufacturer_name: false,
    asset_serial_number: false,
  });
  const { t } = useTranslation(['button', 'asset']);
  const [selectedNode, setSelectedNode] = useState<{ type: 'template' | 'modelObject'; data: any } | null>(null);

  useEffect(() => {
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);

  useEffect(() => {
    if (templates.length > 0) {
      if (!currentTemplateID) {
        const firstTemplate = templates[0];
        setCurrentTemplateID(firstTemplate.parsedData.$id);
        setTemplateData(firstTemplate);
      }
    }
  }, [templates]);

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

  if (!schema) return <div>Loading...</div>;

  const renderCard = (title: string, keys: string[]) => {
    const renderedFields = keys
      .map((key) => (
         <RenderField
          key={key}
          fieldKey={key}
          property={schema?.properties[key] as Property}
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
      ))
      .filter(Boolean);
    return (
      <Card title={title} className='mb-4'>
        <div className='flex p-fluid grid shadow-lg'>
          {renderedFields.length > 0 ? (
            renderedFields
          ) : (
            <div className='col-12 text-center p-4'>
              <p className='text-gray-500 font-italic no-data-text'>No Data Found !!</p>
            </div>
          )}
        </div>
      </Card>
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
          className='mt-2 p-inputtext-lg'
        />
      </div>
    );
  };

  const handleTreeSelect = (nodeType: 'template' | 'modelObject', data: any) => {
    setSelectedNode({ type: nodeType, data });
    let templateData;
    let newFormData: Record<string, any> = {};

    if (nodeType === 'template') {
      delete data.properties;
      templateData = data;
      newFormData = {}; // Clear form data when selecting a new template
    } else if (nodeType === 'modelObject') {
      templateData = templates.find((t) => t.parsedData.$id === data.type);

      if (!templateData) {
        console.error('Template not found for model object');
        return;
      }
      // Prefill the form with model object data
      newFormData = {
        ...data,
        ...data.properties,
        product_name: data.properties?.product_name || data.product_name || '',
      };
      // Handle eclass fields
      Object.keys(newFormData).forEach((key) => {
        if (key.startsWith('eclass:')) {
          const eclassKey = key.replace('eclass:', '');
          newFormData[eclassKey] = newFormData[key];
          delete newFormData[key];
        }
      });
    }

    if (templateData) {
      setCurrentTemplateID(templateData.$id);
      setTemplateData(templateData);
      const templateTitle = templateData.parsedData?.title || templateData.title;
      setAssetCategory(templateTitle.replace('template', '').trim());
      setSchema(templateData.parsedData || null);
      updateFilterOptions(templateData.parsedData?.properties || {});
      setFormData(newFormData);
    }
  if (nodeType === 'modelObject') {
      const newFormData = {
        ...data,
      };
      delete newFormData._id;
      delete newFormData.company_id;
      delete newFormData.__v;
      delete newFormData.templateData;
      delete newFormData.properties;
      setFormData(newFormData);
      setCurrentTemplateID(data.type);
    }  };

  return (
    <BlockUI blocked={loading}>
      <Toast ref={toast} />
      <div className="flex"  >
        <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}>
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className={isSidebarExpand ? "create-container" : " create-container-collapse"}>
          <Navbar navHeader={t('asset:createAsset')} />
          <div className='container-fluid create-asset-form-container mt-2 d-flex'>
            <div className='template-sidebar col-3'>
              <h3>Templates and Model Objects</h3>
              <TemplateSidebar
                templates={templates.map((t) => ({ ...t, ...t.parsedData }))}
                modelObjects={modelObjects}
                onNodeSelect={handleTreeSelect}
                templateName={''}
              />
            </div>
            <div className='form-container col-9'>
              {selectedNode ? (
                <>
                  <div>
                    <h5 className='template-form-heading' >
                      {selectedNode?.type === 'template'
                        ? `${assetCategory} Template`
                        : `${assetCategory} Template - Model Object: ${formData.product_name || ''}`}
                    </h5>
                  </div>
                  <div className='mb-5'>
                    <form
                      onSubmit={(e) =>
                        handleSubmit(
                          e,
                          formData,
                          setValidateAsset,
                          toast,
                          router,
                          API_URL,
                          currentTemplateID,
                          assetCategory
                        )
                      }
                    >
                      <div>
                        {renderCard('IFF Identifications', iffIdentifications)}
                        {renderCard('IFF Documentations', iffDocumentations)}
                        {renderCard('IFF Parameter Fields', parameterKeys)}
                        {renderCard('EClass Fields', eclassKeys)}
                      </div>
                      <div className='flex'>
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
                          <ListBox options={filterOptions} optionLabel='label' className='mt-2 p-inputtext-lg' />
                        </div>
                      </div>
                      <div className='flex'>{renderRealtimeData()}</div>
                      <div className='form-btn-container mb-6 flex justify-content-end align-items-center'>
                        <Button
                          label={t('button:cancel')}
                          severity='danger'
                          outlined
                          className='mr-2'
                          type='button'
                          onClick={(e) => handleReset(e, formData, setFormData, schema, uploadedFileKeys, setFileUploadKey, toast)}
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
      </div>
      <Footer />
    </BlockUI>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['header', 'button', 'placeholder', 'asset'])),
    },
  };
}

export default CreateAssetForm;
