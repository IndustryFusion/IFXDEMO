
import { RefObject, Dispatch, SetStateAction } from 'react';
import { Toast } from 'primereact/toast';
import type { Schema } from '@/interfaces/assetTypes';

export interface SectionProps {
  source: string;
  onDraftSelect?: (draft: any) => void;
  setIsDirty?:boolean;
  templates: any[];
  onSaveDraft?:any;
  selectedTemplateName: string;
  onNodeSelect: (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any         
  ) => void;
  modelObjects: any[];
  schema: Schema;
  setSchema: Dispatch<SetStateAction<Schema>>;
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
  allComponentStatus: Record<string,any>,
  setAllComponentStatus: Dispatch<SetStateAction<Record<string, string>>>;
  isDraftMode: boolean;
  selectedDraft?: any | null;
  modelObjecType: string;
  setDraftCreated: React.Dispatch<React.SetStateAction<boolean>>;
  jumpToTemplateDropdown?: () => void;
  selectedModelObject?:any
  asset?: Record<string, any>;
  loading?: boolean;
  xanaFormData: Record<string,any>;
}



export type MachineModelSectionProps = Pick<
  SectionProps,
  | 'schema'
  | 'setSchema'
  | 'formData'
  | 'setFormData'
  | 'focusedFields'
  | 'setFocusedFields'
  | 'fileUploadKey'
  | 'setFileLoading'
  | 'fileLoading'
  | 'API_URL'
  | 'toast'
  | 'assetCategory'
  | 'setAllComponentStatus'
  | 'templates'
  | 'jumpToTemplateDropdown' 
  | 'selectedModelObject' 
  | 'asset'
  | 'xanaFormData'
>;
export type RelationshipSectionProps = Pick<
  SectionProps,
  | 'schema'
  | 'setSchema'
  | 'formData'
  | 'setFormData'
  | 'focusedFields'
  | 'setFocusedFields'
  | 'fileUploadKey'
  | 'setFileLoading'
  | 'fileLoading'
  | 'API_URL'
  | 'toast'
  | 'assetCategory'
  | 'setAllComponentStatus'
  | 'templates'
>;
