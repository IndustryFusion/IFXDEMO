//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//    http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React, { useRef, useState } from "react";
import { useRouter } from "next/router";
import { verifyTemporaryCredentials } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Message } from "primereact/message";
import { Divider } from "primereact/divider";
import Image from "next/image";
import { validateEmail, validatePassword } from "../../utility/validationUtils";
import "../../app/globals.css";
import "../../styles/reset-password-form.css";
import axios from "axios";
import { Toast } from "primereact/toast";

function ResetPasswordForm() {
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const [formValues, setFormValues] = useState({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [messageInfo, setMessageInfo] = useState<{
    severity: "success" | "error" | undefined;
    text: string;
  }>({ severity: undefined, text: "" });

  const showMessage = (severity: "success" | "error", text: string) => {
    setMessageInfo({ severity, text });
  };

  const [passwordMismatch, setPasswordMismatch] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const footer = (
    <>
      <Divider />
      <p className="mt-2">Suggestions</p>
      <ul className="pl-2 ml-2 mt-0 line-height-3">
        <li>Minimum 8 characters</li>
        <li>At least one number</li>
        <li>At least one special character</li>
      </ul>
    </>
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (emailError || passwordError || passwordMismatch) {
      showMessage("error", "Please fix the errors before proceeding!");
      return;
    }
    try {
      const { email, currentPassword, newPassword } = formValues;
      const response = await verifyTemporaryCredentials(
        email,
        currentPassword,
        newPassword,
        toast
      );

      if (response.status === 204) {
        showMessage("success", response.message);
        setTimeout(() => {
          router.push("/dashboard");
        }, 500);
      } else {
        showMessage("error", response.message);
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showMessage("error", "Password reset failed: " + error.response.data.message);
      } else {
        showMessage(
          "error",
          "Password reset failed. An unknown error occurred."
        );
      }
    }
  };

  const handleCancel = () => {
    router.push("/auth/login");
  };

  return (
    <section className="section_update_password">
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
          <h1 className="auth_title">Reset Password</h1>
          <div className="spacer-xsmall"></div>
          <div className="subtext">
            Enter your temporary credentials and new password.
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
                  className="input-field"
                  id="email"
                  name="email"
                  type="email"
                  value={formValues.email}
                  required
                  onBlur={handleEmailBlur}
                  onChange={handleChange}
                />
                <label htmlFor="email">Email*</label>
              </div>
              {emailError && (
                <label htmlFor="email" className="error_message">
                  {emailError}
                </label>
              )}
            </div>
            <div className="form_field">
              <div className="p-field p-float-label password-container">
                <Password
                  className="input-field"
                  id="currentPassword"
                  name="currentPassword"
                  value={formValues.currentPassword}
                  onChange={handleChange}
                  toggleMask
                  feedback={false}
                  required
                />
                <label htmlFor="currentPassword">Temporary Password*</label>
              </div>
            </div>
            <div className="form_field">
              <div className="p-field p-float-label password-container">
                <Password
                  className="input-field"
                  inputId="newPassword"
                  name="newPassword"
                  value={formValues.newPassword}
                  toggleMask
                  promptLabel="Enter your new password"
                  onBlur={handlePasswordBlur}
                  onChange={handleChange}
                  header={""}
                  footer={footer}
                  weakLabel="Weak"
                  mediumLabel="Medium"
                  strongLabel="Strong"
                  required
                />
                <label htmlFor="newPassword">New Password*</label>
              </div>
              {passwordError && (
                <label htmlFor="newPassword" className="error_message">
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
                <label htmlFor="confirm-password">Confirm New Password*</label>
              </div>
              {passwordMismatch && (
                <label htmlFor="confirm-password" className="error_message">
                  {passwordMismatch}
                </label>
              )}
            </div>
            <div className="button_group">
              <button type="submit" className="action_button">
                Save
              </button>
              <button
                type="button"
                className="action_button button_danger"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="image_content">
        <div className="sticky_image"></div>
      </div>
    </section>
  );
}

export default ResetPasswordForm;
