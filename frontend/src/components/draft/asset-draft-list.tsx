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
const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL ||'';
interface Draft {
  _id: string;
  draft_type: string;
  type: string;
  draft_name: string;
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
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [filteredDrafts, setFilteredDrafts] = useState<Draft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<Array<{label: string, value: string}>>([]);
  const menuRef = useRef<Menu>(null);
  const toast = useRef<Toast>(null);

  useEffect(() => {
    fetchAndSetAssetDrafts();
  }, []);

  const fetchAndSetAssetDrafts = async () => {
    try {
      const data = await fetchAssetDraftsByCompanyIfricId(API_URL, toast);
      setDrafts(data);
      setCategories(getUniqueCategories(data));
    } catch (error) {
      console.error('Error fetching asset drafts:', error);
    }
  };

  useEffect(() => {
    filterDrafts();
  }, [searchText, selectedCategory, drafts]);

  const filterDrafts = () => {
    const filtered = drafts.filter(draft => {
      const matchesSearch = draft.draft_name.toLowerCase().includes(searchText.toLowerCase());
      const matchesCategory = selectedCategory ? getAssetTypeDisplay(draft.type) === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
    setFilteredDrafts(filtered);
  };


 return (
    <div className={`draft-list-container ${className || ''}`}>
   
        <div className="search-filter-container">
          <div className="search-box">
            <span className="p-input-icon-left">
              <i className="pi pi-search search-icon" />
              <InputText
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search drafts..."
                className="p-inputtext-sm"
              />
            </span>
          </div>
          <div className="category-dropdown">
            <Dropdown
              value={selectedCategory}
              options={categories}
              onChange={(e) => setSelectedCategory(e.value)}
              placeholder="Filter by category"
              className="p-inputtext-sm"
              showClear
            />
          </div>
        </div>
        <Divider />
        <div className="drafts-list">
          {filteredDrafts.length > 0 ? (
            filteredDrafts.map((draft) => (
              <div
                key={draft._id}
                className={`draft-item ${selectedDraftName === draft.draft_name ? 'selected' : ''}`}
                onClick={() => onDraftSelect?.(draft)}
              >
                <div className="draft-header">
                  <span className="draft-title">{draft.draft_name}</span>
                </div>
                <div className="draft-footer">
                  <span className="type-badge">
                    {getAssetTypeDisplay(draft.type)}
                  </span>
                  <div className="date-info">
                    <span className="date-label">Last Updated</span>
                    <span className="date-text">
                      {formatDateFull(draft.created_at)} at {formatDate(draft.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <i className="pi pi-search" />
              <p>No drafts found</p>
            </div>
          )}
        </div>
    </div>
  );
};

export default DraftList;