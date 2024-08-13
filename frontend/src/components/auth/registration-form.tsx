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

import React, { useState, useEffect } from "react";
import { showToast } from "@/utility/toast";
import { register as registerUser } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { countries } from "countries-list";
import Image from "next/image";
import Link from "next/link";
import { ToastProps } from "@/interfaces/toast";
import "../../styles/registration-form.css";

const RegisterForm: React.FC<ToastProps> = ({ toast }) => {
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

    const [countryOptions, setCountryOptions] = useState<
        { label: string; value: string }[]
    >([]);
    const [termsAccepted, setTermsAccepted] = useState(false);

    useEffect(() => {
        const countriesList = Object.entries(countries).map(
            ([code, country]) => ({
                label: country.name,
                value: country.name,
            })
        );
        setCountryOptions(countriesList);
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTermsAccepted(e.target.checked);
    };

     const handleSubmit = async (event: React.FormEvent) => {
         event.preventDefault();
         try {
             const response = await registerUser(formData);
             if (response.data.success === true) {
                 showToast(
                     toast,
                     "success",
                     "Registration Successful",
                     "We will send the mail for email verification."
                 );
             } else {
                 showToast(
                     toast,
                     "error",
                     "Registration Failed",
                     response.data.message
                 );
             }
         } catch (error) {
             if (error instanceof Error) {
                 showToast(
                     toast,
                     "error",
                     "Registration Failed",
                     error.message
                 );
             } else {
                 showToast(
                     toast,
                     "error",
                     "Registration Failed",
                     "An unknown error occurred."
                 );
             }
         }
     };

    const companySizes = [
        { label: "Small (1-50)", value: "small" },
        { label: "Medium (50-200)", value: "medium" },
        { label: "Large (>200)", value: "large" },
    ];

    const companyCategories = [
        { label: "Logistics", value: "logistics" },
        { label: "Recycler", value: "recycler" },
        { label: "Manufacturer", value: "manufacturer" },
        { label: "Factory Owner", value: "factory_owner" },
        { label: "Service Provider", value: "service_provider" },
        { label: "User", value: "user" },
    ];

    return (
        <div className="form-wrapper">
            <div className="logo-title-container">
                <Image
                    src="/auth/ifric-logo.png"
                    alt="ifric.org logo"
                    className="logo"
                    width={50}
                    height={50}
                />
                <h2 className="site-title">ifric.org</h2>
            </div>
            <div className="sub-headers">
                <h1>Get Started</h1>
                <p>Getting started is easy</p>
            </div>
            <form
                onSubmit={handleSubmit}
                className="p-fluid form-container"
            >
                <div className="p-field p-float-label">
                    <InputText
                        id="company_name"
                        name="company_name"
                        value={formData.company_name}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="company_name">Company Name</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="registration_number"
                        name="registration_number"
                        value={formData.registration_number}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="registration_number">
                        Company Registration Number
                    </label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="address_1"
                        name="address_1"
                        value={formData.address_1}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="address_1">Address 1</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="address_2"
                        name="address_2"
                        value={formData.address_2}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="address_2">Address 2</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="zip"
                        name="zip"
                        value={formData.zip}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="zip">Zip</label>
                </div>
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
                        placeholder="Select a Country"
                        required
                    />
                    <label htmlFor="country">Country</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="admin_name"
                        name="admin_name"
                        value={formData.admin_name}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="admin_name">Admin Name</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="position"
                        name="position"
                        value={formData.position}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="position">Position</label>
                </div>
                <div className="p-field p-float-label">
                    <InputText
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                    <label htmlFor="email">Company Email of Admin</label>
                </div>
                <div className="p-field p-float-label">
                    <Dropdown
                        id="company_size"
                        name="company_size"
                        options={companySizes}
                        value={formData.company_size}
                        onChange={(e) =>
                            setFormData({ ...formData, company_size: e.value })
                        }
                        required
                    />
                    <label htmlFor="company_size">Company Size</label>
                </div>
                <div className="p-field p-float-label">
                    <Dropdown
                        id="company_category"
                        name="company_category"
                        options={companyCategories}
                        value={formData.company_category}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                company_category: e.value,
                            })
                        }
                        required
                    />
                    <label htmlFor="company_category">Company Category</label>
                </div>
                <div className="p-field-checkbox">
                    <label>
                        <input
                            type="checkbox"
                            onChange={handleCheckboxChange}
                            required
                        />{" "}
                        I agree to the <a href="/terms">Terms and Conditions</a>{" "}
                        and <a href="/privacy">Privacy Policy</a>.
                    </label>
                </div>
                <Button
                    label="Create Account"
                    type="submit"
                    className="btn"
                    disabled={!termsAccepted}
                />
                <p className="sign-up">
                    Have an account? <Link href="/auth/login">Sign in!</Link>
                </p>
            </form>
        </div>
    );
};

export default RegisterForm;