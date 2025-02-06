//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//    http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React, { useState, useEffect, useRef } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { addCompanyProductByCompanyIfricId, getCompanyDetailsByIdForFirstTimeUser } from '@/utility/auth';
import { useSearchParams } from 'next/navigation';
import "@/styles/auth/first-time-user-dialog.css";
import router from 'next/router';
import { Toast } from 'primereact/toast';
import { useTranslation } from "next-i18next";

interface CompanyData {
    _id: string;
    company_name: string;
    registration_number: string;
    company_ifric_id: string;
    address_1: string;
    city: string;
    country: string;
    zip: string;
    admin_name: string;
    position: string;
    email: string;
    company_size: string;
    password: string;
    company_verified: string;
    company_domain: string;
    meta_data: {
        created_at: string;
        updated_at: string;
        modified_by: string;
    };
    zcrm_account_id?: string;
    zcrm_contact_id?: string;
    zsub_customer_id?: string;
}

interface Language {
    name: string;
    code: string;
}

interface IndustryFusionDialogProps {
    visible: boolean;
    onHide: () => void;
    companyIfricId: string;
    onShowSuccessToast: () => void;
    onShowErrorToast: () => void;  
}

const IndustryFusionDialog: React.FC<IndustryFusionDialogProps> = ({ 
    visible, 
    onHide, 
    companyIfricId,
    onShowSuccessToast,
    onShowErrorToast
}) => {
    const searchParams = useSearchParams();
    const [accepted, setAccepted] = useState<boolean>(false);
    const [companyData, setCompanyData] = useState<CompanyData | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [showDropdown, setShowDropdown] = useState<boolean>(false);
    const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
    const jwt = searchParams.get('jwt');
    const toast = useRef<Toast>(null);
    const dropdownRef = useRef<any>(null);
    const { t } = useTranslation("auth");
    const languages: Language[] = [
        { name: 'English', code: 'en'  },
        { name: 'Deutsch', code: 'de' }
    ];

    useEffect(()=>{
         if(router.locale){
            const currentLanguage = languages.find(lang => lang.code === router.locale) || languages[0];
            setSelectedLanguage(currentLanguage);
        }
    },[router.locale]);

    useEffect(() => {
        if (companyIfricId && jwt) {
            fetchCompanyDetails();
        }
    }, [companyIfricId, jwt]);

    const fetchCompanyDetails = async () => {
        try {
            setIsLoading(true);
            const response = await getCompanyDetailsByIdForFirstTimeUser(companyIfricId, jwt || '');
            if (response?.data && Array.isArray(response.data) && response.data.length > 0) {
                setCompanyData(response.data[0]);
            }
        } catch (error) {
            console.error('Error fetching company details:', error);
        } finally {
            setIsLoading(false);
        }
    };
    const hideDialog = (): void => {
        onHide && onHide();
        setTimeout(() => {
            router.push("/auth/login");
        }, 3000);
    };

    const handleSubmit = async (): Promise<void> => {
        if (!jwt || !companyIfricId || isSubmitting) return;

        try {
            setIsSubmitting(true);
            const productData = {
                company_ifric_id: companyIfricId,
                product_name: "IFX Platform",
                billing_id: ""
            };
            
            const response = await addCompanyProductByCompanyIfricId(productData, jwt);
            if (response && response?.status === 201) {
                onShowSuccessToast();
                hideDialog();
            }
        } catch (error) {
            console.error('Error adding company product:', error);
            onShowErrorToast();
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleDropdown = () => {
        setShowDropdown(!showDropdown);
    };

   const handleLanguageSelect = async (language: Language) => {
        setSelectedLanguage(language);
        await router.push(router.asPath, undefined, { locale: language.code });
        setShowDropdown(false);
    };

    const footer = (
        <div className="dialog-footer">
            <Button
                label={t('cancel')}
                onClick={hideDialog}
                className="button-cancel"
                disabled={isSubmitting}
            />
            <Button
                label={isSubmitting ? t('submitting') : t('submit')}
                onClick={handleSubmit}
                autoFocus
                disabled={!accepted || isSubmitting}
                className="button-submit"
            />
        </div>
    );
    if (isLoading) {
        return null;
    }

     return (
        <>
            <Toast ref={toast} position="top-right" />
            <Dialog
                visible={visible}
                onHide={hideDialog}
                footer={footer}
                className="custom-dialog"
                contentClassName="dialog-content"
                closeOnEscape={false}
                closable={false}
            >   
                <div className="dialog-container">
                    <div className="left-side">
                        <img 
                            src="/auth/side-frame-dialog.svg" 
                            alt="Side Frame"
                            className=""
                        />
                    </div>

                    <div className="right-side">
                        <div className="dialog-header">
                            <img 
                                src="/sidebar/logo_expanded.svg"
                                alt="IndustryFusion-X"
                                className="logo"
                            />
                            <div className="language-selector" ref={dropdownRef}>
                                <div 
                                    className="logo-group"
                                    onClick={toggleDropdown}
                                >
                                    <img 
                                        src="/auth/globe-02.svg"
                                        alt="Globe"
                                        className="globe-icon"
                                    />
                                    <img 
                                        src="/auth/arrow-down.svg"
                                        alt="Arrow Down"
                                        className={`arrow-icon ${showDropdown ? 'rotated' : ''}`}
                                    />
                                </div>
                                {showDropdown && (
                                    <div className="language-dropdown-menu">
                                        {languages.map((lang) => (
                                            <div
                                                key={lang.code}
                                                className={`language-option ${selectedLanguage?.code === lang.code ? 'selected' : ''}`}
                                                onClick={() => handleLanguageSelect(lang)}
                                            >
                                                {lang.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <h2 className="title">{t('welcome')}</h2>

                        {companyData && (
                            <div className="user-info">
                                <div className="user-info-header">
                                    <div className="circle-initial">
                                        {companyData.admin_name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="admin-name">{companyData.admin_name}</p>
                                        <p className="admin-email">{companyData.email}</p>
                                    </div>
                                </div>
                                <div className="horizontal-separator"></div>
                                <div className="company-info">
                                    <p className="company-name-label">{t('companyName')}</p>
                                    <p className="company-name-value">
                                        {companyData.company_name}
                                    </p>
                                </div>
                               <div className="checkbox-container1">
                                    <div className="checkbox-wrapper">
                                        <Checkbox
                                            checked={accepted}
                                            onChange={(e) => setAccepted(e.checked as boolean)}
                                        />
                                        <p className="checkbox-text">
                                            {t('checkboxText.prefix')} <a href="/privacy" className="text-link">{t('checkboxText.privacyPolicy')}</a> {t('checkboxText.and')}  
                                            <a href="/terms-and-conditions" className="text-link">{t('checkboxText.termsConditions')}</a> {t('checkboxText.suffix')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default IndustryFusionDialog;