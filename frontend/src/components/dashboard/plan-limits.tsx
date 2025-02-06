import Image from 'next/image'
import '../../styles/plan-limits.css'
import InfoElement from '../form-fields/info'
import { useEffect, useRef, useState } from 'react';
import { getAccessGroup } from '@/utility/indexed-db';
import { getCompanySubscriptionAndDppAccess } from '@/utility/auth';
import LoadingCircle from '../loading-circle';
import { Toast } from 'primereact/toast';
import { showToast } from '@/utility/toast';
import { PlanLimitsTourProvider  } from '../ui-navigation-guide/plan-limit';
import SettingsDialog from '../settings/settings-dialog';
import { useRouter } from 'next/router';

interface CompanySubscription {
    _id: string;
    company_id: string;
    product_name: string;
    subscription_id: string | null;
    status: string;
    email: string;
    created_time: string;
    __v: number;
    current_term_ends_at: string;
    current_term_starts_at: string;
    last_billing_at: string;
    next_billing_at: string;
}

interface SubscriptionDppAccess {
    _id: string;
    company_subscription_id: string;
    company_id: string;
    currency_code: string;
    interval_unit: string;
    previous_plan: string | null;
    plan_code: string;
    plan_cost: number;
    temp_hold: string | null;
    date_of_deactivation: string;
    asset_series_base_limit: number;
    asset_series_base_remaning: number;
    payment_declined_count: number;
    dpp_base_storage_limit: number;
    dpp_base_storage_remaining: number;
    product_cert_base_limit: number;
    product_cert_base_remaining: number;
    storage_addon: string | null;
    addon_storage_cost: number;
    addon_storage_limit: number;
    addon_storage_remaining: number;
    product_cert_addon_cost: number;
    product_cert_addon: string | null;
    product_cert_addon_limit: number;
    product_cert_addon_remaining: number;
    company_cert_addon_cost: number;
    company_cert_addon: string;
    company_cert_valid_from: string;
    company_cert_valid_till: string;
    __v: number;
}

export default function PlanLimits() {
    const [companySubscription, setCompanySubscription] = useState<CompanySubscription | null>(null);
    const [subscriptionDppAccess, setSubscriptionDppAccess] = useState<SubscriptionDppAccess | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const toast = useRef<Toast>(null);
    const router = useRouter();

    const fetchPlanData = async () => {
        setIsLoading(true)
        try {
            const companyData = await getAccessGroup();
            const company_ifric_id = companyData.company_ifric_id;
            const response = await getCompanySubscriptionAndDppAccess(company_ifric_id);
       
            if (response && response.status === 200) {
                const { company_subscription, subscription_dpp_access } = response.data;
                setCompanySubscription(company_subscription);
                setSubscriptionDppAccess(subscription_dpp_access);
            } else {
           
                showToast(toast, "error", "Error", "Error fetching plan details.");
            }
        } catch (error: any) {
            showToast(toast, "error", "Error fetching plan status:", error.message); 
        }
        finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchPlanData();
    }, []);

    return (
        <>
        <Toast ref={toast} />
            {isLoading ? (
                <LoadingCircle />
            ) : (
            <PlanLimitsTourProvider>
                <div className="plan_limits_wrapper">
                    <div className="plan_limits_card_grid">
                        <div className="plan_limits_card">
                            <div className="plan_limits_card_title_wrapper">
                                <Image src="/plan_icons/product_models_icon.svg" alt="product model icon" width={26} height={26} />
                                <div>Product Models</div> <InfoElement position='top' content={'Product models from which digital product passports can be created. Upgrade the plan to get more.'} />
                            </div>
                            <div className="plan_limits_card_content_wrapper">
                                <div className="plan_limits_card_content"><span>{subscriptionDppAccess?.asset_series_base_remaning}</span> of <span>{subscriptionDppAccess?.asset_series_base_limit}</span> remaining</div>
                                {subscriptionDppAccess && (subscriptionDppAccess.asset_series_base_remaning / subscriptionDppAccess.asset_series_base_limit) * 100 <= 10 && (
                                    <div className="plan_limit_attention_group" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                        <Image src="/attention_icon_red.svg" width={16} height={16} alt="attention icon" />
                                        Upgrade
                                    </div>
                                )}
                            </div>
                            <div className={`plan_limits_card_progress ${subscriptionDppAccess && (subscriptionDppAccess.asset_series_base_remaning / subscriptionDppAccess.asset_series_base_limit) * 100 <= 10 ? 'attention' : ''}`}>
                                <div className="plan_limits_card_progress_bar" style={{ width: `${subscriptionDppAccess ? (100 - (subscriptionDppAccess.asset_series_base_remaning / subscriptionDppAccess.asset_series_base_limit) * 100) : 0}%` }}>
                                </div>
                            </div>
                        </div>
                        <div className="plan_limits_card">
                            <div className="plan_limits_card_title_wrapper">
                                <Image src="/plan_icons/company_icon.svg" alt="product model icon" width={26} height={26} />
                                <div>Company Certificate</div> <InfoElement position='top' content={'A certified company can certify the authenticity of its products. Buy company certificate using addons.'} />
                            </div>
                            {subscriptionDppAccess && subscriptionDppAccess.company_cert_addon ? (
                                <div>
                                    <div className="plan_limits_card_content_wrapper">
                                        <div className="plan_limits_card_certification_wrapper">
                                            <Image src="/plan_icons/certified_icon.svg" width={20} height={20} alt="certified icon" />
                                            <div>
                                                <div>Successfully certified</div>
                                                <div className="plan_limits_card_content">Valid until {subscriptionDppAccess?.company_cert_valid_till}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="plan_limit_attention_group is_blue manage-cert" style={{ justifyContent: 'flex-end' }} onClick={() => router.push('/certificates')}>
                                        Manage certificates
                                    </div>
                                </div>
                            ) : (
                                <div className='plan_card_company_not_certified_wrapper'>
                                    <div className="plan_limits_card_content_wrapper">
                                        <div className="plan_limits_card_certification_wrapper">
                                            <Image src="/attention_icon_red.svg" width={20} height={20} alt="Not certified icon" />
                                            <div>
                                                <div>Not certified</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="plan_limit_attention_group" style={{ justifyContent: 'flex-end' }} onClick={() => router.push("/update-plan?from=plan-settings")}>
                                        Buy certification
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="plan_limits_card">
                            <div className="plan_limits_card_title_wrapper">
                                <Image src="/plan_icons/storage_icon.svg" alt="product model icon" width={26} height={26} />
                                <div>Storage</div> <InfoElement position='top' content={'Storage utilized for documents, images in your product models and passports. Buy more using storage addon with higher quantity.'} />
                            </div>
                            <div className="addon_limit_wrapper">
                                <div className="addon_title">Base limit</div>
                                <div className="plan_limits_card_content_wrapper">
                                    <div className="plan_limits_card_content"><span>{subscriptionDppAccess?.dpp_base_storage_remaining} GB</span> of <span>{subscriptionDppAccess?.dpp_base_storage_limit} GB</span> remaining</div>
                                    {subscriptionDppAccess && (subscriptionDppAccess.dpp_base_storage_remaining / subscriptionDppAccess.dpp_base_storage_limit) * 100 <= 10 && (
                                        <div className="plan_limit_attention_group" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                            <Image src="/attention_icon_red.svg" width={16} height={16} alt="attention icon" />
                                            Upgrade
                                        </div>
                                    )}
                                </div>
                                <div className={`plan_limits_card_progress ${subscriptionDppAccess && (subscriptionDppAccess.dpp_base_storage_remaining / subscriptionDppAccess.dpp_base_storage_limit) * 100 <= 10 ? 'attention' : ''}`}>
                                    <div className="plan_limits_card_progress_bar" style={{ width: `${subscriptionDppAccess ? (100 - (subscriptionDppAccess.dpp_base_storage_remaining / subscriptionDppAccess.dpp_base_storage_limit) * 100) : 0}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="addon_title">Add on limit</div>
                                <div className="plan_limits_card_content_wrapper">
                                    <div className="plan_limits_card_content"><span>{subscriptionDppAccess?.addon_storage_remaining} GB</span> of <span>{subscriptionDppAccess?.addon_storage_limit} GB</span> remaining</div>
                                    {subscriptionDppAccess && (subscriptionDppAccess.addon_storage_remaining / subscriptionDppAccess.addon_storage_limit) * 100 <= 10 && (
                                        <div className="plan_limit_attention_group" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                            <Image src="/attention_icon_red.svg" width={16} height={16} alt="attention icon" />
                                            Upgrade
                                        </div>
                                    )}
                                    {subscriptionDppAccess && !subscriptionDppAccess.storage_addon && (
                                        <div className="plan_limit_attention_group is_blue buy-more-storage"  onClick={() => router.push("/update-plan?from=plan-settings")}>                      
                                            <Image src="/plan_icons/addon_icon.svg" width={16} height={16} alt="attention icon" />
                                            Buy more storage
                                        </div>
                                    )}
                                </div>
                                <div className={`plan_limits_card_progress ${subscriptionDppAccess && (subscriptionDppAccess.addon_storage_remaining / subscriptionDppAccess.addon_storage_limit) * 100 <= 10 ? 'attention' : ''}`}>
                                    <div className="plan_limits_card_progress_bar" style={{ width: `${subscriptionDppAccess ? (100 - (subscriptionDppAccess.addon_storage_remaining / subscriptionDppAccess.addon_storage_limit) * 100) : 0}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="plan_limits_card">
                            <div className="plan_limits_card_title_wrapper">
                                <Image src="/plan_icons/certificate_icon.svg" alt="product model icon" width={26} height={26} />
                                <div>Product Certificates</div> <InfoElement position='top' content={'Product certification allows certified companies to certify its assets. Buy more using product certificate addon with higher quantity.'} />
                            </div>
                            <div className="addon_limit_wrapper">
                                <div className="addon_title">Base limit</div>
                                <div className="plan_limits_card_content_wrapper">
                                    <div className="plan_limits_card_content"><span>{subscriptionDppAccess?.product_cert_base_remaining}</span> of <span>{subscriptionDppAccess?.product_cert_base_limit}</span> remaining</div>
                                    {subscriptionDppAccess && (subscriptionDppAccess.product_cert_base_remaining / subscriptionDppAccess.product_cert_base_limit) * 100 <= 10 && (
                                        <div className="plan_limit_attention_group" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                            <Image src="/attention_icon_red.svg" width={16} height={16} alt="attention icon" />
                                            Upgrade
                                        </div>
                                    )}
                                </div>
                                <div className={`plan_limits_card_progress ${subscriptionDppAccess && (subscriptionDppAccess.product_cert_base_remaining / subscriptionDppAccess.product_cert_base_limit) * 100 <= 10 ? 'attention' : ''}`}>
                                    <div className="plan_limits_card_progress_bar" style={{ width: `${subscriptionDppAccess ? (100 - (subscriptionDppAccess.product_cert_base_remaining / subscriptionDppAccess.product_cert_base_limit) * 100) : 0}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="addon_title">Addon limit</div>
                                <div className="plan_limits_card_content_wrapper">
                                    <div className="plan_limits_card_content"><span>{subscriptionDppAccess?.product_cert_addon_remaining}</span> of <span>{subscriptionDppAccess?.product_cert_addon_limit}</span> remaining</div>
                                    {subscriptionDppAccess && (subscriptionDppAccess.product_cert_addon_remaining / subscriptionDppAccess.product_cert_addon_limit) * 100 <= 10 && (
                                        <div className="plan_limit_attention_group" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                            <Image src="/attention_icon_red.svg" width={16} height={16} alt="attention icon" />
                                            Upgrade
                                        </div>
                                    )}
                                    {subscriptionDppAccess && !subscriptionDppAccess.product_cert_addon && (
                                        <div className="plan_limit_attention_group is_blue" onClick={() => router.push("/update-plan?from=plan-settings")}>
                                            <Image src="/plan_icons/addon_icon.svg" width={16} height={16} alt="attention icon" />
                                            Buy more certificates
                                        </div>
                                    )}
                                </div>
                                <div className={`plan_limits_card_progress ${subscriptionDppAccess && (subscriptionDppAccess.product_cert_addon_remaining / subscriptionDppAccess.product_cert_addon_limit) * 100 <= 10 ? 'attention' : ''}`}>
                                    <div className="plan_limits_card_progress_bar" style={{ width: `${subscriptionDppAccess ? (100 - (subscriptionDppAccess.product_cert_addon_remaining / subscriptionDppAccess.product_cert_addon_limit) * 100) : 0}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </PlanLimitsTourProvider>
            )}
        </>
    )
}