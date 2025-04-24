import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmPopup, confirmPopup } from 'primereact/confirmpopup';
import { getAccessGroup } from '@/utility/indexed-db';
import '@/styles/draft/asset-draft-list.css';
import { fetchAssetDraftsByCompanyIfricId, formatDate, formatDateFull, getAssetTypeDisplay, getUniqueCategories } from '@/utility/form-util';
import { Toast } from 'primereact/toast';
import { OverlayPanel } from 'primereact/overlaypanel';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { fetchDrafts } from '@/redux/draft/assetDraftByCompanyIfricId';
import axios from 'axios';
import { showToast } from '@/utility/toast';
import LoadingCircle from '../loading-circle';
import { useTranslation } from 'next-i18next';
const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL ||'';
interface Draft {
  _id: string;
  draft_type: string;
  type: string;
  draft_name?: string;
  company_ifric_id: string;
  created_at: string;
  properties: Record<string, any>;
}

interface DraftListProps {
  onDraftSelect?: (draft: Draft) => void;
  onDraftEdit?: (draft: Draft) => void;
  onDraftDelete?: (draftId: string) => void;
  onCreateNewDraft?: () => void;
  selectedDraftName?: string;
  className?: string;
}

const DraftList: React.FC<DraftListProps> = ({
  onDraftSelect,
  onDraftEdit,
  onDraftDelete,
  onCreateNewDraft,
  selectedDraftName,
  className
}) => {
  const [filteredDrafts, setFilteredDrafts] = useState<Draft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<Array<{label: string, value: string}>>([]);
  const menuRef = useRef<Menu>(null);
  const toast = useRef<Toast>(null);
  const filterRef = useRef<OverlayPanel>(null);
  const dispatch = useDispatch();
  const { drafts, status } = useSelector((state: RootState) => state.assetDrafts);
  const isLoading = status === 'loading';
  const { t } = useTranslation(["asset", "overview"]);
  useEffect(() => {
    dispatch(fetchDrafts({ toast }));
    if (drafts.length) {
      setCategories(getUniqueCategories(drafts));
    }
  }, [dispatch]);

    useEffect(() => {
      filterDrafts();
    }, [searchText, selectedCategory, drafts]);

  const filterDrafts = () => {
    const filtered = drafts.filter(draft => {
      // Safely handle potentially undefined draft_name
      const draftName = draft?.draft_name || '';
      const searchQuery = searchText?.toLowerCase() || '';
      
      // Search match - case insensitive
      const matchesSearch = draftName.toLowerCase().includes(searchQuery);
      
      // Category match - with type check
      const matchesCategory = !selectedCategory || 
        (draft?.type && getAssetTypeDisplay(draft.type) === selectedCategory);

      return matchesSearch && matchesCategory;
    });
    setFilteredDrafts(filtered.reverse());
  };


 return (
    <div className={`draft-list-container ${className || ''}`}>
   
        <div className="search-filter-container">
          <div className="search-box">
              <i className="pi pi-search search-icon" />
              <InputText
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t("overview:search_drafts")}
                className="p-inputtext-sm"
              />
            <span className="filter-icon-wrapper" onClick={(e) => filterRef.current?.toggle(e)}>
            <img src="/filter_icon.svg"className="pi pi-filter"  style={{ cursor: 'pointer',   color: selectedCategory ? 'var(--primary-color)' : 'inherit'  }} />
          </span>        
          </div>
          <OverlayPanel ref={filterRef} className="filter-overlay">
          <div className="filter-options">
            <div 
              className="filter-option"
              onClick={() => {
                setSelectedCategory(null);
                filterRef.current?.hide();
              }}
            >
              <span>{t("overview:all_categories")}</span>
            </div>
            {categories.map(category => (
              <div 
                key={category.value}
                className={`filter-option ${selectedCategory === category.value ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedCategory(category.value);
                  filterRef.current?.hide();
                }}
              >
                <span>{category.label}</span>
              </div>
            ))}
          </div>
        </OverlayPanel>
        </div>
        {/* <Divider /> */}
        <div className="drafts-list">
        {isLoading ? (
          <div className="loader-asset-draft">
            <LoadingCircle />
          </div>
          ) : filteredDrafts.length > 0 ? (
            filteredDrafts.map((draft) => (
              <div
                key={draft._id}
                className={`draft-item ${selectedDraftName === draft.draft_name ? 'selected' : ''}`}
                onClick={() => onDraftSelect?.(draft)}
              >
                <div className="draft-header">
                <div className="type-badge">
                    {getAssetTypeDisplay(draft.type)}
                  </div>
                  <span className="draft-title">{draft.draft_name}</span>
                </div>
                <div className="draft-footer">
                  <div className="date-info">
                    <span className="date-label">{t("overview:last_updated")}</span>
                    <span className="date-text">
                      {formatDateFull(draft.created_at)} {t("overview:at")} {formatDate(draft.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <i className="pi pi-search" />
              <p>{t("overview:no_drafts")}</p>
            </div>
          )}
        </div>
    </div>
  );
};

export default DraftList;