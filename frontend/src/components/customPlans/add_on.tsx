
import "../../styles/add-on.css";
import { useEffect, useState } from "react";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { useRouter } from "next/router";
import { InputSwitch } from "primereact/inputswitch";
import {
  formattedValue,
  productCertificateOptions,
  storageOptions,
} from "../../utility/pricing-util";

interface CompanySubscription {
  current_term_ends_at?: string;
  subscription_id?: string;
  status?: string;
}

interface SubscriptionDppAccess {
  _id: string;
  plan_code: string;
  product_cert_addon_limit?: number;
  storage_addon?: boolean;
  addon_storage_limit?: number;
  company_cert_addon?: boolean;
}

interface AddonSelection {
  addon_code: string;
  addon_quantity: string;
  addon_amount: number;
  addon_checked: boolean;
}

interface AddOnSelections {
  selectedProductCertificates: AddonSelection;
  selectedStorage: AddonSelection;
  selectedCompanyCertificates: AddonSelection;
}

interface AddOnProps {
  companySubscription: CompanySubscription | null;
  subscriptionDppAccess: SubscriptionDppAccess | null;
  addonSelections: AddOnSelections;
  onAddonSelectionsChange: (selections: AddOnSelections) => void;
  isYearly: boolean;
}

const DEFAULT_SELECTIONS: AddOnSelections = {
  selectedProductCertificates: {
    addon_code: "A2",
    addon_quantity: "200",
    addon_amount: 19.99,
    addon_checked: false,
  },
  selectedStorage: {
    addon_code: "A1",
    addon_quantity: "3",
    addon_amount: 2.99,
    addon_checked: false,
  },
  selectedCompanyCertificates: {
    addon_code: "A3",
    addon_quantity: "1",
    addon_amount: 8.24,
    addon_checked: false,
  },
};

const DEFAULT_SELECTIONS_YEAR: AddOnSelections = {
  selectedProductCertificates: {
    addon_code: "A2",
    addon_quantity: "200",
    addon_amount: 239.88,
    addon_checked: false,
  },
  selectedStorage: {
    addon_code: "A1",
    addon_quantity: "3",
    addon_amount: 35.88,
    addon_checked: false,
  },
  selectedCompanyCertificates: {
    addon_code: "A3",
    addon_quantity: "1",
    addon_amount: 99.9,
    addon_checked: false,
  },
};
const COMPANY_CERT_PRICE = {
  monthly: 8.24,
  yearly: 99.90
};

const AddOn: React.FC<AddOnProps> = ({
  companySubscription,
  subscriptionDppAccess,
  addonSelections,
  onAddonSelectionsChange,
  isYearly
}) => {
  const router = useRouter();
  const isPricingPlans = router.pathname === "/pricing-plans";
  const [activeTab, setActiveTab] = useState<number>(0);

  const {
    selectedProductCertificates,
    selectedStorage,
    selectedCompanyCertificates,
  } = addonSelections;

  const calculateYearlyAmount = (monthlyAmount: number) => {
    return monthlyAmount * 12;
  };
  const updateAddonSelections = (subscriptionDppAccess: SubscriptionDppAccess | null,isYearly: boolean) => {
    if (!subscriptionDppAccess) return;
    let updatedSelections: any;
    if (isYearly){
      updatedSelections = { ...DEFAULT_SELECTIONS_YEAR };
    }
    else {
      updatedSelections = { ...DEFAULT_SELECTIONS };
    }

    if (subscriptionDppAccess.company_cert_addon) {
      updatedSelections.selectedCompanyCertificates.addon_checked = true;
    }

    if (subscriptionDppAccess.product_cert_addon_limit) {
      const certLimit = subscriptionDppAccess.product_cert_addon_limit.toString();
      const certOption = productCertificateOptions.find((opt) => opt.value === certLimit);

      updatedSelections.selectedProductCertificates = {
        ...updatedSelections.selectedProductCertificates,
        addon_quantity: certLimit,
        addon_checked: true,
        addon_amount: certOption ? certOption.amount : 0,
      };
    }

    // Initialize Storage addon
    if (subscriptionDppAccess.addon_storage_limit) {
      const storageLimit = subscriptionDppAccess.addon_storage_limit.toString();
      const storageOption = storageOptions.find((opt) => opt.value === storageLimit);

      updatedSelections.selectedStorage = {
        ...updatedSelections.selectedStorage,
        addon_quantity: storageLimit,
        addon_checked: !!subscriptionDppAccess.storage_addon,
        addon_amount: storageOption ? storageOption.amount : 0,
      };
    }

    // 1) Company Certificates
    if (updatedSelections.selectedCompanyCertificates.addon_checked) {
      updatedSelections.selectedCompanyCertificates.addon_amount = isYearly
        ? COMPANY_CERT_PRICE.yearly
        : COMPANY_CERT_PRICE.monthly;
    }

    // 2) Product Certificates
    if (updatedSelections.selectedProductCertificates.addon_checked) {
      const certOpt = productCertificateOptions.find(
        (opt) => opt.value === updatedSelections.selectedProductCertificates.addon_quantity
      );
      if (certOpt) {
        updatedSelections.selectedProductCertificates.addon_amount = isYearly
          ? calculateYearlyAmount(certOpt.amount)
          : certOpt.amount;
      }
    }

    // 3) Storage
    if (updatedSelections.selectedStorage.addon_checked) {
      const storageOpt = storageOptions.find(
        (opt) => opt.value === updatedSelections.selectedStorage.addon_quantity
      );
      if (storageOpt) {
        updatedSelections.selectedStorage.addon_amount = isYearly
          ? calculateYearlyAmount(storageOpt.amount)
          : storageOpt.amount;
      }
    }

    return updatedSelections;
  };
  useEffect(() => {
    const newSelections = updateAddonSelections(subscriptionDppAccess, isYearly);
    if (newSelections) {
      onAddonSelectionsChange(newSelections);
    }
  }, [subscriptionDppAccess, isYearly]);


  const handleDropdownChange = (key: keyof AddOnSelections, value: string, options: any[]) => {
    const selectedOption = options.find((opt) => opt.value === value);
    if (!selectedOption) return;
      const baseAmount = selectedOption.amount;
      const amount = isYearly ? calculateYearlyAmount(baseAmount) : baseAmount;
    
    onAddonSelectionsChange({
      ...addonSelections,
      [key]: {
        ...addonSelections[key],
        addon_quantity: value,
        addon_amount: amount,
        addon_checked: true,
      },
    });
  };

  const handleCheckboxChange = (key: keyof AddOnSelections, isChecked: boolean) => {
    onAddonSelectionsChange({
      ...addonSelections,
      [key]: {
        ...addonSelections[key],
        addon_checked: isChecked,
      },
    });

    if (!isChecked) {
      if (key === "selectedStorage") {
        handleDropdownChange(key, "0", storageOptions);
      } else if (key === "selectedProductCertificates") {
        handleDropdownChange(key, "0", productCertificateOptions);
      }
    }
  };

  const handleCardClick = (key: keyof AddOnSelections) => {
    if (!addonSelections[key].addon_checked) {
      onAddonSelectionsChange({
        ...addonSelections,
        [key]: {
          ...addonSelections[key],
          addon_checked: true,
        },
      });
    }
  };

  const resetStorage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (subscriptionDppAccess) {
      let defaultStorage: any;
      if (isYearly){
        defaultStorage = DEFAULT_SELECTIONS_YEAR.selectedStorage;
      }
      else {
        defaultStorage = DEFAULT_SELECTIONS.selectedStorage;
      }
      
      const baseAmount = storageOptions.find((opt) => opt.value === defaultStorage.addon_quantity)?.amount || 0;
      
      onAddonSelectionsChange({
        ...addonSelections,
        selectedStorage: {
          ...addonSelections.selectedStorage,
          addon_quantity: defaultStorage.addon_quantity, 
          addon_amount: isYearly ? calculateYearlyAmount(baseAmount) : baseAmount,
          addon_checked: false
        }
      });
    }
  };

  const resetProductCertificate = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (subscriptionDppAccess) {
      let defaultCertificate: any;
      if (isYearly){
        defaultCertificate = DEFAULT_SELECTIONS_YEAR.selectedProductCertificates;
      }
      else {
        defaultCertificate = DEFAULT_SELECTIONS.selectedProductCertificates;
      }
      const baseAmount = productCertificateOptions.find((opt) => opt.value === defaultCertificate.addon_quantity )?.amount || defaultCertificate.addon_amount;
      onAddonSelectionsChange({
        ...addonSelections,
        selectedProductCertificates: {
          ...addonSelections.selectedProductCertificates,
          addon_quantity: defaultCertificate.addon_quantity,
          addon_amount: isYearly ? calculateYearlyAmount(baseAmount) : baseAmount,
          addon_checked: false
        }
      });
    }
  };


  return (
    <>
      <div className="add-on-container">
        <h3 className={isPricingPlans ? "add-on-pricing-title" : "add-on-title"}>
          Manage Addons
        </h3>
        <div className="add-on-cards">
          {/* Storage Addon Card */}
          <div className="add-on-card" onClick={() => handleCardClick("selectedStorage")}>
            <div className="flex flex-column align-items-end justify-content-end">
              <div className="mb-2 mr-3">
                <Checkbox
                  className="ml-3 add-on-checkbox"
                  value="A1"
                  onChange={(e) => handleCheckboxChange("selectedStorage", e.checked)}
                  checked={selectedStorage.addon_checked}
                />
              </div>
            </div>
            <img
              src="/cloud-saving-done.svg"
              alt="cloud-saving-done"
              className="add-on-img mb-3"
            />
            <p className="add-on-text m-0">Addon</p>
            <h5 className="add-on-card-title">Storage</h5>
            <p className="add-on-card-para">
              Expand your storage for digital product passports, documents, and media to support your growing data needs.
            </p>
            <div>
              <div className="add-on-dropdown">
                <div className="flex justify-content-between align-items-center addon-dropdown">
                  <Dropdown
                    appendTo="self"
                    id="storage_certificate"
                    name="storage_certificate"
                    value={selectedStorage.addon_quantity}
                    options={storageOptions}
                    onChange={(e) =>
                      handleDropdownChange("selectedStorage", e.value, storageOptions)
                    }
                    placeholder={storageOptions[0].label}
                  />
                  <img
                    className="dropdown-icon-img"
                    src="/dropdown-icon.svg"
                    alt="dropdown-icon"
                  />
                </div>
              </div>
              <p className="add-on-subtext">
               {isYearly ? "The overall available storage is billed yearly." : "The overall available storage is billed monthly."}
              </p>
            </div>
            <div className="flex align-items-center justify-content-end my-5">
              <span className="add-on-card-value">
                {formattedValue(selectedStorage.addon_amount)} €
              </span>
              <span className="add-on-card-text">
                {isYearly ? "/ Year" : "/ Mo."}
              </span>
            </div>
            <div 
              className="add_on_reset" 
              onClick={(e) => {
                e.stopPropagation();
                resetStorage(e);
              }}
            >
              Reset Selection
            </div>
          </div>

          {/* Product Certificates Card */}
          <div className="add-on-card" onClick={() => handleCardClick("selectedProductCertificates")}>
            <div className="flex flex-column align-items-end justify-content-end">
              <div className="mb-2 mr-3">
                <Checkbox
                  className="ml-3 add-on-checkbox"
                  value="A2"
                  onChange={(e) => handleCheckboxChange("selectedProductCertificates", e.checked)}
                  checked={selectedProductCertificates.addon_checked}
                />
              </div>
            </div>
            <img
              src="/document-validation.svg"
              alt="document-validation"
              className="add-on-img mb-3"
            />
            <p className="add-on-text m-0">Addon</p>
            <h5 className="add-on-card-title">Product Certificates</h5>
            <p className="add-on-card-para">
              Provide your customers with verified, trustworthy product certificates that ensure authenticity, compliance, and traceability for every product.
            </p>
            <div>
              <div className="add-on-dropdown">
                <div className="flex justify-content-between align-items-center addon-dropdown">
                  <Dropdown
                    appendTo="self"
                    id="product_certificate"
                    name="product_certificate"
                    value={selectedProductCertificates.addon_quantity}
                    options={productCertificateOptions}
                    onChange={(e) =>
                      handleDropdownChange("selectedProductCertificates", e.value, productCertificateOptions)
                    }
                    placeholder={productCertificateOptions[0].label}
                  />
                  <img
                    className="dropdown-icon-img"
                    src="/dropdown-icon.svg"
                    alt="dropdown-icon"
                  />
                </div>
              </div>
              <p className="add-on-subtext">
                Calculated monthly and roll over to the new month.
              </p>
            </div>
            <div className="flex align-items-center justify-content-end my-5">
              <span className="add-on-card-value">
                {formattedValue( selectedProductCertificates.addon_amount)} €
              </span>
              <span className="add-on-card-text">
                {isYearly ? "/ Year" : "/ Mo."}
              </span>
            </div>
            <div 
              className="add_on_reset" 
              onClick={(e) => {
                e.stopPropagation();
                resetProductCertificate(e);
              }}
            >
              Reset Selection
            </div>
          </div>

          <div className="add-on-card" onClick={() => handleCardClick("selectedCompanyCertificates")}>
            <div className="flex flex-column align-items-end justify-content-end">
              <div className="mb-2 mr-3">
                <Checkbox
                  className="ml-3 add-on-checkbox"
                  value="A3"
                  onChange={(e) => handleCheckboxChange("selectedCompanyCertificates", e.checked)}
                  checked={selectedCompanyCertificates.addon_checked}
                />
              </div>
            </div>
            <img
              src="/permanent-job.svg"
              alt="permanent-job"
              className="add-on-img mb-3"
            />
            <p className="add-on-text m-0">Addon</p>
            <h5 className="add-on-card-title">Company Certificate</h5>
            <p className="add-on-card-para">
              A trusted digital identity boosts customer confidence, enables secure collaborations and seamless data exchange in digital ecosystems.
            </p>
            <div>
              <div className="flex gap-2">
                <img src="/checkmark-circle-1.svg" alt="checkmark-circle-1" />
                <p>Issue Certificate</p>
              </div>
              <p className="add-on-subtext">
                Your Company Certificate renews yearly.
              </p>
            </div>
            <div className="flex align-items-center justify-content-end my-5">
             <span className="add-on-card-value">
              {formattedValue(isYearly ? COMPANY_CERT_PRICE.yearly : COMPANY_CERT_PRICE.monthly)} €
            </span>
            <span className="add-on-card-text">
              {isYearly ? "/ Year" : "/ Mo."}
            </span>
            </div>
          </div>
        </div>
        <div className={`flex gap-3 mt-4 ${isPricingPlans ? "ml-10 add-on-pricing-card-content" : "ml-8 add-on-card-content"}`}>
          <img src="/hedera_img.svg" alt="hedera-img" />
          <p className="add-on-card-para">
            Our certificates are designed to provide maximum trust and security.
            All certificates are stored immutably on the Hedera Hashgraph,
            ensuring data integrity and transparency for all stakeholders.
          </p>
        </div>
      </div>
    </>
  );
};

export default AddOn;
