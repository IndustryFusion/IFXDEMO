import React, { useState, useRef, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Password } from "primereact/password";
import {
  getErpSettings,
  createErpSettings,
  updateErpSettings,
  getErpFields,
} from "@/utility/erp";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import axios from "axios";
import {getCompanyIfricId} from "@/utility/asset"
import "../../styles/erp-page.css"

interface ERPSettingsFormProps {
  companyId: string;
  onErpFieldsChange: (erpFields: Record<string, string>) => void;
  onErpNameChange: (erpName: string) => void;
  accessGroup: any
}

interface ErpSettings {
  erp_name: string;
  erp_url: string;
  auth_keys: string;
  vpn_url: string;
  vpn_credentials: string;
}

interface FormData {
  companyID: string;
  erp_settings: ErpSettings;
  other_settings: Record<string, any>;
}

const ERPSettingsForm: React.FC<ERPSettingsFormProps> = ({
  companyId,
  onErpFieldsChange,
  onErpNameChange,
  accessGroup
}) => {
  const [formData, setFormData] = useState<FormData>({
    //After user management implementation, need to register a company for developers with ifric id urn_ifric_admin.
    companyID: getCompanyIfricId(),
    erp_settings: {
      erp_name: "",
      erp_url: "",
      auth_keys: "",
      vpn_url: "",
      vpn_credentials: "",
    },
    other_settings: {},
  });
  const [isExisting, setIsExisting] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useRef<Toast>(null);

  const erpOptions = [
    { label: "Monitor", value: "erp_monitor" },
    { label: "SAP", value: "erp_sap" },
  ];

  const tooltipContent = "You dont have Access"
  useEffect(() => {
    fetchSettings();
  }, [companyId]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await getErpSettings(companyId);
      setFormData({
        companyID: companyId,
        erp_settings: {
          erp_name: data.erp_settings.erp_name,
          erp_url: data.erp_settings.erp_url,
          auth_keys: data.erp_settings.auth_keys,
          vpn_url: data.erp_settings.vpn_url,
          vpn_credentials: data.erp_settings.vpn_credentials,
        },
        other_settings: data.other_settings || {},
      });
      setIsExisting(true);
      // onCompanyIdChange(companyId);
      onErpNameChange(data.erp_settings.erp_name);

      if (data.erp_settings.erp_name) {
        await fetchErpFields(data.erp_settings.erp_name);
      }
    } catch (error) {
      console.error("Error fetching company details:", error);
      setIsExisting(false);
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | { target: { name: string; value: string } }
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      erp_settings: { ...prev.erp_settings, [name]: value },
    }));
  };

  const fetchErpFields = async (erpName: string) => {
    const erpFieldsData = await getErpFields(erpName);
    const flattenedFields = flattenErpFields(erpFieldsData.fields);
    onErpFieldsChange(flattenedFields);
  };

  const handleErpNameChange = async (e: {
    target: { name: string; value: string };
  }) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      erp_settings: { ...prev.erp_settings, [name]: value },
    }));

    onErpNameChange(value);

    if (value) {
      try {
        setLoading(true);
        await fetchErpFields(value);
        showToast(
          toast,
          "success",
          "Success",
          "ERP fields fetched successfully"
        );
      } catch (error) {
        console.error("Error fetching ERP fields:", error);
        onErpFieldsChange({}); // Clear the ERP fields on error
        showToast(toast, "error", "Error", "Failed to fetch ERP fields");
        handleError(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const flattenErpFields = (
    fields: Record<string, any>
  ): Record<string, string> => {
    const flattened: Record<string, string> = {};
    Object.entries(fields).forEach(([category, categoryFields]) => {
      Object.entries(categoryFields as Record<string, string>).forEach(
        ([key, value]) => {
          flattened[`${category}.${key}`] = value;
        }
      );
    });
    return flattened;
  };

  const handleSaveOrUpdate = async () => {
    setLoading(true);
    try {
      if (isExisting) {
        await updateErpSettings(companyId, formData);
        showToast(
          toast,
          "success",
          "Success",
          "ERP settings updated successfully"
        );
      } else {
        await createErpSettings(formData);
        showToast(
          toast,
          "success",
          "Success",
          "ERP settings created successfully"
        );
      }
    } catch (error) {
      console.error("Error saving ERP settings:", error);
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleError = (error: unknown) => {
    let errorMessage = "An unknown error occurred";
    if (axios.isAxiosError(error) && error.response) {
      errorMessage =
        error.response.data?.message || "Failed to perform the operation";
    } else if (error instanceof Error) {
      errorMessage = error.message;
    } else if (
      typeof error === "object" &&
      error !== null &&
      "message" in error
    ) {
      errorMessage = (error as any).message as string;
    }
    showToast(toast, "error", "Error", errorMessage);
  };

  return (
    <div className="p-fluid">
      <Toast ref={toast} />
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="companyID">
          Company IFRIC ID
        </label>
        <InputText
          className="erp-input mb-2"
          id="companyID"
          name="companyID"
          value={companyId}
          readOnly
        />
      </div>
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="erp_name">
          ERP name
        </label>
        <div className="  flex justify-content-between align-items-center erp-dropdown">
          <Dropdown
            appendTo="self"
            id="erp_name"
            name="erp_name"
            value={formData.erp_settings.erp_name}
            options={erpOptions}
            onChange={handleErpNameChange}
            placeholder="Select ERP"
          />
          <img
            className="dropdown-icon-img"
            src="/dropdown-icon.svg"
            alt="dropdown-icon"
          />
        </div>
      </div>
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="erp_url">
          ERP URL
        </label>
        <InputText
          id="erp_url"
          name="erp_url"
          value={formData.erp_settings.erp_url}
          onChange={handleChange}
          className="erp-input mb-2"
        />
      </div>
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="auth_keys">
          Auth keys
        </label>
        <InputText
          id="auth_keys"
          name="auth_keys"
          value={formData.erp_settings.auth_keys}
          onChange={handleChange}
          className="erp-input mb-2"
        />
      </div>
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="vpn_url">
          VPN URL
        </label>
        <InputText
          id="vpn_url"
          name="vpn_url"
          value={formData.erp_settings.vpn_url}
          onChange={handleChange}
          className="erp-input mb-2"
        />
      </div>
      <div className="flex flex-column">
        <label className="erp-label-text" htmlFor="vpn_credentials">
          VPN Credentials
        </label>
        <Password
          id="vpn_credentials"
          name="vpn_credentials"
          value={formData.erp_settings.vpn_credentials}
          onChange={handleChange}
          toggleMask
          feedback={false}
          className="erp-input mb-2"
        />
      </div>
      <div className="flex mt-1 w-6 erp-update-btn-container">
        <Button
          label={isExisting ? "Update" : "Create"}
          onClick={handleSaveOrUpdate}
          className="p-button-secondary  erp-update-btn"
          loading={loading}
          disabled={isExisting ? !accessGroup?.update : !accessGroup?.create}
          // tooltip={isExisting ? 
          //   (!accessGroup?.update ? tooltipContent : undefined) : 
          //   (!accessGroup?.create ? tooltipContent : undefined)
          // }
          // tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
        />
      </div>
    </div>
  );
};

export default ERPSettingsForm;
