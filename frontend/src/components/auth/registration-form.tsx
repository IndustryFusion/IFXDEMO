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

import React, { useState, useEffect, useRef } from "react";
import { register as registerUser } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { useRouter } from "next/router";
import { Message } from "primereact/message";
import { countries } from "countries-list";
import { Checkbox } from "primereact/checkbox";
import Link from "next/link";
import {
  validateEmail,
  validateRegistrationNum,
} from "../../utility/validationUtils";
import Image from "next/image";
import "../../app/globals.css";
import "../../styles/registration-form.css";
import axios from "axios";
import { Toast } from "primereact/toast";

function RegisterForm() {
  type FormDataKeys = keyof typeof formData;
  const [formData, setFormData] = useState({
    company_name: "",
    registration_number: "",
    address_1: "",
    address_2: "",
    country: "",
    zip: "",
    admin_name: "",
    position: "",
    email: "",
    company_size: "",
    company_category: "",
  });

  const handleOpenTerms = (e: { preventDefault: () => void; }, flag: string) => {
    e.preventDefault(); // Prevent default anchor behavior
    const currentHost = window.location.origin; // Get the current hostname (e.g., https://xxx.org)
    let termsPath;
    if (flag == "terms") {
      termsPath = '/terms-and-conditions'; // Define the new path (e.g., '/terms')
    }
    else if (flag == "privacy") {
      termsPath = '/privacy'; // Define the new path (e.g., '/terms')
    }
    const newUrl = currentHost + termsPath; // Construct the new URL
    window.open(newUrl, '_blank', 'noopener,noreferrer'); // Open the new window with terms page
  }

  const [countryOptions, setCountryOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const countriesList = Object.entries(countries).map(([code, country]) => ({
      label: country.name,
      value: country.name,
    }));
    setCountryOptions(countriesList);
  }, []);

  //backend form validation starts
  const [messageInfo, setMessageInfo] = useState<{
    severity: "success" | "error" | undefined;
    text: string;
  }>({ severity: undefined, text: "" });

  const showMessage = (severity: "success" | "error", text: string) => {
    setMessageInfo({ severity, text });
  };
  //backend form validation ends

  //frontend form validation starts
  const requiredFields = [
    "company_name",
    "registration_number",
    "address_1",
    "zip",
    "country",
    "admin_name",
    "email",
    "company_category",
  ];
  const [requiredFieldErrors, setRequiredFieldErrors] = useState<
    Record<string, string>
  >({});
  const [emailError, setEmailError] = useState<string>("");
  const [registrationNumError, setRegistrationNumError] = useState<string>("");
  const toast = useRef<Toast>(null);

  const handleEmailBlur = () => {
    if (formData.email) {
      setEmailError(validateEmail(formData.email));
    }
  };

  const handleRegistrationBlur = () => {
    if (formData.registration_number) {
      setRegistrationNumError(
        validateRegistrationNum(formData.registration_number)
      );
    }
  };
  // frontend form validation ends
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (requiredFieldErrors[name]) {
      setRequiredFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const [checked, setChecked] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const newRequiredFieldErrors: Record<string, string> = {};
    requiredFields.forEach((field) => {
      if (!formData[field as FormDataKeys]) {
        newRequiredFieldErrors[field] = "This field is required";
      }
    });

    setRequiredFieldErrors(newRequiredFieldErrors);
    if (Object.keys(newRequiredFieldErrors).length) {
      showMessage("error", "Please complete all mandatory fields.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const emailValidationError = validateEmail(formData.email);
    const registrationValidationError = validateRegistrationNum(
      formData.registration_number
    );

    setEmailError(emailValidationError);
    setRegistrationNumError(registrationValidationError);

    if (emailValidationError || registrationValidationError) {
      showMessage("error", "Please fix the errors before proceeding!");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      setLoading(true);
      const response = await registerUser(formData,toast);
      console.log(response.data);
      const email = formData.email;
      if (response.data.success === true) {
        showMessage("success", "Registration Successful");
        setFormData({
          company_name: "",
          registration_number: "",
          address_1: "",
          address_2: "",
          country: "",
          zip: "",
          admin_name: "",
          position: "",
          email: "",
          company_size: "",
          company_category: "",
        });
        setLoading(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => {
          router.push(`/thankyou?email=${encodeURIComponent(email)}`);
        }, 1000);
      } else {
        setLoading(false);
        showMessage("error", response.data.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showMessage("error", "Registration Failed: " + error.response.data.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        showMessage(
          "error",
          "Registration Failed due to an unknown error. Please try again"
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const companySizes = [
    { label: "Small (1-50)", value: "small" },
    { label: "Medium (50-200)", value: "medium" },
    { label: "Large (>200)", value: "large" },
  ];

  const companyCategories = [
    { label: "Manufacturer", value: "manufacturer" },
    { label: "Factory Owner", value: "factory_owner" },
    { label: "Service Provider", value: "service_provider" },
    { label: "Retailer", value: "retailer" },
    { label: "Logistics", value: "logistics" },
    { label: "Recycler", value: "recycler" },
    { label: "User", value: "user" },
  ];

  return (
    <section className="section_login">
       <Toast ref={toast} />
      <div className="form_content">
        <div className="form_wrapper">
        <Image
            src="/sidebar/logo_expanded.svg"
            alt="IFX logo"
            width={205}
            height={38}
          ></Image>
          <div className="spacer-small"></div>
          <h1 className="auth_title">Get Started!</h1>
          <div className="spacer-xsmall"></div>
          <div className="subtext">
            Let's get started by filling in the form
          </div>
          <div className="spacer-medium"></div>
          <form onSubmit={handleSubmit} className="form_fluid_container">
            {messageInfo.text && (
              <Message
                severity={messageInfo.severity}
                text={messageInfo.text}
              />
            )}
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="company_name"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                />
                <label htmlFor="company_name">Company Name*</label>
              </div>
              {requiredFieldErrors.company_name && (
                <label htmlFor="company_name" className="error_message">
                  {requiredFieldErrors.company_name}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="registration_number"
                  name="registration_number"
                  value={formData.registration_number}
                  onChange={handleChange}
                  onBlur={handleRegistrationBlur}
                />
                <label htmlFor="registration_number">
                  Company Registration Number*
                </label>
              </div>
              {requiredFieldErrors.registration_number && (
                <label htmlFor="registration_number" className="error_message">
                  {requiredFieldErrors.registration_number}
                </label>
              )}
              {registrationNumError && (
                <label htmlFor="registration_number" className="error_message">
                  {registrationNumError}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="address_1"
                  name="address_1"
                  value={formData.address_1}
                  onChange={handleChange}
                />
                <label htmlFor="address_1">Address 1*</label>
              </div>
              {requiredFieldErrors.address_1 && (
                <label htmlFor="address_1" className="error_message">
                  {requiredFieldErrors.address_1}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="address_2"
                  name="address_2"
                  value={formData.address_2}
                  onChange={handleChange}
                />
                <label htmlFor="address_2">Address 2</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="zip"
                  name="zip"
                  value={formData.zip}
                  onChange={handleChange}
                />
                <label htmlFor="zip">Zip*</label>
              </div>
              {requiredFieldErrors.zip && (
                <label htmlFor="zip" className="error_message">
                  {requiredFieldErrors.zip}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <Dropdown
                  id="country"
                  name="country"
                  options={countryOptions}
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.value })
                  }
                  filter
                  filterBy="label"
                />
                <label htmlFor="country">Country*</label>
              </div>
              {requiredFieldErrors.country && (
                <label htmlFor="country" className="error_message">
                  {requiredFieldErrors.country}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="admin_name"
                  name="admin_name"
                  value={formData.admin_name}
                  onChange={handleChange}
                />
                <label htmlFor="admin_name">Admin Name*</label>
              </div>
              {requiredFieldErrors.admin_name && (
                <label htmlFor="admin_name" className="error_message">
                  {requiredFieldErrors.admin_name}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                />
                <label htmlFor="position">Position</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleEmailBlur}
                />
                <label htmlFor="email">Company Email of Admin*</label>
              </div>
              {requiredFieldErrors.email && (
                <label htmlFor="email" className="error_message">
                  {requiredFieldErrors.email}
                </label>
              )}
              {emailError && (
                <label htmlFor="email" className="error_message">
                  {emailError}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <Dropdown
                  id="company_size"
                  name="company_size"
                  options={companySizes}
                  value={formData.company_size}
                  onChange={(e) =>
                    setFormData({ ...formData, company_size: e.value })
                  }
                />
                <label htmlFor="company_size">Company Size</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <Dropdown
                  id="company_category"
                  name="company_category"
                  options={companyCategories}
                  value={formData.company_category}
                  onChange={(e) =>
                    setFormData({ ...formData, company_category: e.value })
                  }
                />
                <label htmlFor="company_category">Company Category*</label>
              </div>
              {requiredFieldErrors.company_category && (
                <label htmlFor="company_category" className="error_message">
                  {requiredFieldErrors.company_category}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="checkbox_field">
                  <Checkbox
                    inputId="policy-checkbox"
                    onChange={(e) => setChecked(e.checked || false)}
                    checked={checked}
                  />
                  <label htmlFor="policy-checkbox" className="legal_text">
                    I agree to the{" "}
                    <a className="text_link" onClick={(e) => handleOpenTerms(e, 'terms')} href="/">
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a className="text_link" onClick={(e) => handleOpenTerms(e, 'privacy')} href="/">
                      Privacy Policy
                    </a>
                    .
                  </label>
              </div>
            </div>
            <button
              className="action_button"
              type="submit"
              disabled={!checked || loading}
            >
              {loading && <div className="spinner"></div>}
              {!loading && "Create Account"}
            </button>
          </form>
          <p className="text-align-center">
            Have an account?{" "}
            <Link className="text_link" href="/auth/login">
              Sign in!
            </Link>
          </p>
        </div>
      </div>
      <div className="image_content">
        <div className="sticky_image"></div>
      </div>
    </section>
  );
}

export default RegisterForm;
