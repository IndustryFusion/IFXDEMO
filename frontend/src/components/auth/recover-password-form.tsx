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

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import "../../styles/recover-password.css";
import { Password } from "primereact/password";
import { Divider } from "primereact/divider";
import { InputText } from "primereact/inputtext";
import { Message } from "primereact/message";
import { validateEmail, validatePassword } from "../../utility/validationUtils";
import Link from "next/link";
import { MdLockReset } from "react-icons/md";
import "../../app/globals.css";
import { recoverPassword } from "@/services/auth/auth-service";
import axios from "axios";
import { Toast } from "primereact/toast";
import { useTranslation } from "next-i18next";

function RecoverPasswordForm() {
  const router = useRouter();
  const [formValues, setFormValues] = useState({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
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
  const [passwordMismatch, setPasswordMismatch] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const toast = useRef<Toast>(null);
  const { t } = useTranslation(['button','asset']);

  useEffect(() => {
    const { email } = router.query;
    if (email && typeof email === "string") {
      setFormValues((prev) => ({ ...prev, email: decodeURIComponent(email) }));
    }
  }, [router.query]);

  const handleEmailBlur = () => {
    if (formValues.email) {
      setEmailError(validateEmail(formValues.email));
    }
  };

  const handlePasswordBlur = () => {
    if (formValues.newPassword) {
      setPasswordError(validatePassword(formValues.newPassword));
      validatePasswords();
    }
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormValues((prevState) => ({ ...prevState, [name]: value }));
  };

  const validatePasswords = () => {
    if (
      formValues.newPassword &&
      formValues.confirmPassword &&
      formValues.newPassword !== formValues.confirmPassword
    ) {
      setPasswordMismatch("New Password and Confirm Password do not match!");
    } else {
      setPasswordMismatch("");
    }
  };
  //frontend form validation ends
  const footer = (
    <>
      <Divider />
      <p className="mt-2">{t("password.suggestion")}</p>
      <ul className="pl-2 ml-2 mt-0 line-height-3">
        <li>{t("password.min_char")}s</li>
        <li>{t("password.at_least_num")}</li>
        <li>{t("password.at_least_char")}</li>
      </ul>
    </>
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (emailError || passwordError || passwordMismatch) {
      showMessage("error", "Please fix the errors before proceeding!");
      return;
    }

    // Check if new and confirm passwords match
    if (formValues.newPassword !== formValues.confirmPassword) {
      setError("New Password and Confirm Password do not match!");
      return;
    }

    if (
      !formValues.email ||
      !formValues.currentPassword ||
      !formValues.newPassword
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      const result = await recoverPassword(
        formValues.email,
        formValues.currentPassword,
        formValues.newPassword,
        toast
      );

      if (result.success && result.status === 200) {
        setError("");
        setVisible(true);
        setFormValues({
          email: "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        showMessage("success", "Password upadted successful!");
        setTimeout(() => {
          router.push(`/auth/login`);
        }, 1000);
      } else {
        setError(
          result.message || "Failed to update password. Please try again."
        );
      }
    } catch (error) {
      console.error("Error updating password:", error);
      if (axios.isAxiosError(error) && error.response) {
        setError(error.response.data.message);
      } else {
        setError("An error occurred while updating the password. Please try again.");
      }
    }
  };

  return (
    <section className="section_reset_password">
      <Toast ref={toast} />
      <div className="page-wrapper">
        <div className="padding-global">
          <div className="form_cover">
            <div className="logo_wrapper">
            <Image
            src="/sidebar/logo_expanded.svg"
            alt="IFX logo"
            width={205}
            height={38}
          ></Image>
            </div>
            <div className="text-align-center">
              <div className="title_wrapper">
                <MdLockReset className="reset_icon" />
                <h1 className="recovery_title">{t("password.reset_pass")}</h1>
              </div>
              <div className="spacer-xsmall"></div>
              <div className="subtext">
                  {t("password.check_msg")}
              </div>
            </div>
            <div className="spacer-medium"></div>
            <form onSubmit={handleSubmit} className="p-fluid form-container">
              {messageInfo.text && (
                <Message
                  severity={messageInfo.severity}
                  text={messageInfo.text}
                />
              )}
              <div className="form_field">
                <div className="p-field p-float-label">
                  <InputText
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={handleChange}
                    onBlur={handleEmailBlur}
                    required
                  />
                  <label htmlFor="email">{t("password.email")}</label>
                </div>
                {emailError && (
                  <label htmlFor="email" className="error_message">
                    {emailError}
                  </label>
                )}
              </div>
              <div className="form_field">
                <div className="p-field p-float-label">
                  <Password
                    name="currentPassword"
                    inputId="current-password"
                    toggleMask
                    feedback={false}
                    required
                    value={formValues.currentPassword}
                    onChange={handleChange}
                  />
                  <label htmlFor="current-password">
                    {t("password.curr_temp_pass")}
                  </label>
                </div>
              </div>
              <div className="form_field">
                <div className="p-field p-float-label">
                  <Password
                    name="newPassword"
                    toggleMask
                    inputId="new-password"
                    required
                    header={""}
                    footer={footer}
                    value={formValues.newPassword}
                    onChange={handleChange}
                    onBlur={handlePasswordBlur}
                  />
                  <label htmlFor="new-password">{t("password.new_pass")}</label>
                </div>
                {passwordError && (
                  <label htmlFor="email" className="error_message">
                    {passwordError}
                  </label>
                )}
              </div>
              <div className="form_field">
                <div className="p-field p-float-label">
                  <Password
                    name="confirmPassword"
                    toggleMask
                    inputId="confirm-password"
                    feedback={false}
                    required
                    value={formValues.confirmPassword}
                    onChange={handleChange}
                    onBlur={validatePasswords}
                  />
                  <label htmlFor="confirm-password">
                   {t("password.confirm_pass")}
                  </label>
                </div>
                {passwordMismatch && (
                  <label htmlFor="confirm-password" className="error_message">
                    {passwordMismatch}
                  </label>
                )}
              </div>
              <button className="action_button" type="submit">
              {t("password.submit")}
              </button>
            </form>
            <div className="spacer-small"></div>
            <div className="flex_center">
              <Link href="/auth/login" className="text_link">
                {t("password.go_back_login")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RecoverPasswordForm;
