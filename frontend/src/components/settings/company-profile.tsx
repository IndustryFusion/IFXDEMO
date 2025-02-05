import React, { useEffect, useState, useRef } from "react";
import { getAccessGroup } from "@/utility/indexed-db";
import axios from "axios";
import Image from "next/image";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { Tooltip } from "primereact/tooltip";
import { MenuItem } from "primereact/menuitem";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";
import { countries } from "countries-list";
import { getCompanyDetailsByIfricId, updateCompanyDetails } from "@/utility/auth";
import { useDispatch } from "react-redux";
import { updateCompanyName } from "@/redux/dashboard/dashboardSlice";
import "../../styles/settings/company-profile.css";
const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

interface CompanyDetails {
  _id: string;
  __v: number;
  password: string;
  company_name: string;
  admin_name: string;
  registration_number: string;
  position: string;
  company_size: string;
  email: string;
  address_1: string;
  city: string;
  country: string;
  zip: string;
  [key: string]: string | number;
}

export default function CompanyProfile () {
  const [companyDetails, setCompanyDetails] = useState<CompanyDetails>();
  const [verifyCompany, setVerifyCompany] = useState<boolean>(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const [countryOptions, setCountryOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch();

  const fetchCompanyDetails = async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await getAccessGroup();
      const id = data?.company_ifric_id;

      if (!id) {
        showToast(toast, "error", "Error", "No company_ifric_id found");
        return;
      }

      const url = `${REGISTRY_API_URL}/auth/get-company-details/${id}`;
      const response = await getCompanyDetailsByIfricId(id);
      if(response?.data) {
        setCompanyDetails(response.data[0] || '');
        setName(response.data[0].company_name);
        setRegistrationNumber(response.data[0].registration_number|| '');
        setCompanySize(response.data[0].company_size|| '');
        setAddress(response.data[0].address_1|| '');
        setCity(response.data[0].city|| '');
        setZipCode(response.data[0].zip || '');
        setCountry(response.data[0].country || '');
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Error fetching Company details");
      }
    }
  };
  const setCompanyOptions = () => {
    const countriesList = Object.entries(countries).map(([code, country]) => ({
      label: country.name,
      value: country.name,
    }));
    setCountryOptions(countriesList);
  };
  useEffect(() => {
    fetchCompanyDetails();
    setCompanyOptions();
  }, []);

  const handleSave = async () => {
    try {
      if (!companyDetails) return;
      if (
        name === (companyDetails.company_name || '') &&
        registrationNumber === (companyDetails.registration_number || '') &&
        companySize === (companyDetails.company_size || '') &&
        address === (companyDetails.address_1 || '') &&
        city === (companyDetails.city || '') &&
        zipCode === (companyDetails.zip || '') &&
        country === (companyDetails.country || '')
      ) {
        showToast(
          toast,
          "error",
          "Error",
          "Please fix the errors before proceeding!"
        );
        return;
      } else {
        setLoading(true);
        const dataToSend = {
          company_name: name ? name : companyDetails?.company_name,
          registration_number: registrationNumber
            ? registrationNumber
            : companyDetails?.registration_number,
          company_size: companySize
            ? companySize
            : companyDetails?.company_size,
          address_1: address ? address : companyDetails?.address_1,
          city: city ? city : companyDetails?.city,
          country: country ? country : companyDetails?.country,
          zip: zipCode ? zipCode : companyDetails?.zip,
        };
 
        const data = await getAccessGroup();
        const id = data?.company_ifric_id;
        const response = await updateCompanyDetails(id, dataToSend);
  
        if (response?.data.status == 204) {
          showToast(toast, "success", "Success", "Company details updated");
          setEditMode(false);
          setLoading(false);

          // update company name in dashboard 
          dispatch(updateCompanyName(name));
        } else {
          showToast(toast, "warn", "warn", response?.data.message);
        }
        setCompanyDetails({
          _id: companyDetails?._id ?? "",
          __v: companyDetails?.__v ?? 0,
          password: companyDetails?.password ?? "",
          company_name: name ? name : companyDetails?.company_name ?? "",
          admin_name: companyDetails?.admin_name ?? "",
          registration_number: registrationNumber
            ? registrationNumber
            : companyDetails?.registration_number ?? "",
          position: companyDetails?.position ?? "",
          company_size: companySize
            ? companySize
            : companyDetails?.company_size ?? "",
          email: companyDetails?.email ?? "",
          address_1: address ? address : companyDetails?.address_1 ?? "",
          city: city ? city : companyDetails?.city ?? "",
          country: country ? country : companyDetails?.country ?? "",
          zip: zipCode ? zipCode : companyDetails?.zip ?? "",
        });
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Unable to update user details!");
      }
    }
  };

  const isChanged = () => {
    if (!companyDetails) return false;

    return (
      name !== (companyDetails.company_name || '') ||
      registrationNumber !== (companyDetails.registration_number || '') ||
      companySize !== (companyDetails.company_size || '') ||
      address !== (companyDetails.address_1 || '') ||
      city !== (companyDetails.city || '') ||
      country !== (companyDetails.country || '') ||
      zipCode !== (companyDetails.zip || '')
    );
  };
  const companySizes =[
    { label: "-None-", value: "-None-" },
    { label: "1-10", value: "1-10" },
    { label: "11-50", value: "11-50" },
    { label: "51-100", value: "51-100" },
    { label: "101-200", value: "101-200" },
    { label: "201-500", value: "201-500" },
    { label: "501-1000", value: "501-1000" },
    { label: ">1000", value: ">1000" }
  ];

  return (
    <div className="settings_tab_content">
      <Toast ref={toast} />
      <div className="profile_content_wrapper">
        <div className="profile_picture_wrapper">
          <div>
            <div className="user_avatar" style={{ backgroundColor: "black" }}>
              {companyDetails?.company_name.charAt(0)}
            </div>
          </div>
          <div className="button_group">
            {/* <Tooltip
              target={editButtonRef}
              position="left"
              mouseTrack
              mouseTrackTop={10}
            >
              Company details can't be edited before company verification
            </Tooltip> */}
            <button
              ref={editButtonRef}
              className="profile_btn company-edit-btn"
              onClick={() => setEditMode(true)}
            >
              <img
                alt="edit_icon"
                width={20}
                height={20}
                src="/settings/edit_white.svg"
              ></img>
              <div>Edit</div>
            </button>
            {isChanged() && !loading && (
              <button className="profile_btn is_save company-save-btn" onClick={handleSave}>
                <img
                  alt="check_mark"
                  width={20}
                  height={20}
                  src="/settings/tick_white.svg"
                ></img>
                <div>Save</div>
              </button>
            )}
          </div>
        </div>
        <form action="" className="profile_form">
          <div className="profile_title">Company Profile</div>
          <div className="profile_description">Manage your company details</div>
          <div className="spacer-small"></div>
          <div className="company_profile_grid">
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="name"
                  name="Name"
                  value={name || ""}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  disabled={!editMode}
                ></InputText>
                <label htmlFor="name">Username</label>
              </div>
              {!name && companyDetails?.company_name && (
                <label htmlFor="name" className="error_message">
                  This field is required!
                </label>
              )}
              <div className="company_details_checkbox_wrapper">
                <Checkbox
                  checked={verifyCompany}
                  // onChange={() => setVerifyCompany(!verifyCompany)}
                  inputId="company-verification"
                />
                <label htmlFor="company-verification">Verified</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="admin-name"
                  name="Admin name"
                  value={companyDetails?.admin_name || ''}
                  disabled
                ></InputText>
                <label htmlFor="admin-name">Admin Name</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="registration-number"
                  name="Registration Number"
                  value={registrationNumber}
                  onChange={(e) => {
                    setRegistrationNumber(e.target.value);
                  }}
                  disabled={!editMode}
                ></InputText>
                <label htmlFor="registration-number">Registration Number</label>
              </div>
              {!registrationNumber && companyDetails?.registration_number && (
                <label htmlFor="registration-number" className="error_message">
                  This field is required!
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="position"
                  name="Position"
                   value={companyDetails?.position || ''} 
                  disabled
                ></InputText>
                <label htmlFor="admin-name">Position</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <Dropdown
                  id="company_size"
                  name="company_size"
                  options={companySizes}
                  value={companySize}
                  onChange={(e) => setCompanySize(e.target.value)}
                  className="company_profile_dropdown"
                  disabled={!editMode}
                />
                <label htmlFor="company_size">Company Size</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="email"
                  value={companyDetails?.email || ''}
                  disabled
                ></InputText>
                <label htmlFor="email">Email</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputTextarea
                  id="address"
                  name="Address"
                  autoResize
                  rows={4}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="company_profile_dropdown"
                  disabled={!editMode}
                  style={{ minHeight: "96px" }}
                />
                <label htmlFor="address">Address</label>
              </div>
              {!address && companyDetails?.address_1 && (
                <label htmlFor="address" className="error_message">
                  This field is required!
                </label>
              )}
            </div>
            <div className="country_address_grid">
              <div className="form_field">
                <div className="p-field p-float-label">
                  <InputText
                    id="city"
                    name="city"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                    }}
                    disabled={!editMode}
                  ></InputText>
                  <label htmlFor="city">City</label>
                </div>
                {!city && companyDetails?.city && (
                  <label htmlFor="city" className="error_message">
                    This field is required!
                  </label>
                )}
              </div>
              <div className="form_field">
                <div className="p-field p-float-label">
                  <InputText
                    id="zip-code"
                    name="Zip Code"
                    value={zipCode}
                    onChange={(e) => {
                      setZipCode(e.target.value);
                    }}
                    disabled={!editMode}
                  ></InputText>
                  <label htmlFor="zip-code">Zip Code</label>
                </div>
                {!zipCode && companyDetails?.zip && (
                  <label htmlFor="zip-code" className="error_message">
                    This field is required!
                  </label>
                )}
              </div>
              <div className="form_field" style={{ gridColumn: "span 2" }}>
                <div className="p-field p-float-label">
                  <Dropdown
                    id="country"
                    name="Country"
                    options={countryOptions}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="company_profile_dropdown"
                    disabled={!editMode}
                    filter
                    filterBy="label"
                  />
                  <label htmlFor="zip-code">Country</label>
                </div>
                {!country && companyDetails?.country && (
                  <label htmlFor="country" className="error_message">
                    This field is required!
                  </label>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
