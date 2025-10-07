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

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { login } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import Link from "next/link";
import { Message } from "primereact/message";
import { validateEmail } from "../../utility/validationUtils";
import { storeAccessGroup, getAccessGroup } from "@/utility/indexed-db";
import { jwtDecode } from 'jwt-decode';
import axios from "axios";
import { useTranslation } from "next-i18next";
import { Checkbox } from "primereact/checkbox";
import EmailIcon from "../icons/email-icon";
import PasswordIcon from "../icons/password-icon";
import { updatePopupVisible } from '@/utility/update-popup';
import { resetReduxState } from '@/redux/store';

interface DecodedToken {
  exp: number;
}

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState<boolean>(false);
  const { t } = useTranslation("login");

  //backend form validation starts
  const [messageInfo, setMessageInfo] = useState<{
    severity: "success" | "error" | undefined;
    text: string;
  }>({ severity: undefined, text: "" });
  const showMessage = (severity: "success" | "error", text: string) => {
    setMessageInfo({ severity, text });
  };

  useEffect(() => {
    if (messageInfo.text) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [messageInfo.text]); 

  // backend form validation ends
  const [loading, setLoading] = useState(false);

  // frontend form validation starts
  const [emailError, setEmailError] = useState<string>("");
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };
  const handleEmailBlur = () => {
    if (email) {
      setEmailError(validateEmail(email, t));
    }
  };
  // frontend form validation ends


  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (emailError) {
      showMessage("error", "Please fix the errors before proceeding!");
      return;
    }

    try {
      setLoading(true);
      const response = await login(email, password);
      if (response.data && response.data.status === 200) {
        updatePopupVisible(false);
        const loginData = response.data.data;
        await storeAccessGroup(loginData);
        // await storeInvoiceAndBilling(loginData);
        showMessage("success", "Login successful!");
        setTimeout(() => {
          router.push(`/dashboard`);
        }, 1000);
        await resetReduxState();
      } else {
        setLoading(false);
        showMessage("error", response.data.message);
      }
    } catch (error) {
      let errorMessage =
        "An unknown error occurred. Raise the issue in the contact form of IFRIC website";
      if (axios.isAxiosError(error) && error.response) {
        errorMessage = error.response.data.message;
      }
      showMessage("error", errorMessage);
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="auth_form_wrapper">
        <div className="auth_form_padding">
          <div className="text-align-center">
            <h1 className="auth_title">{t("welcome_back")}</h1>
            <div className="spacer-xsmall"></div>
            <div className="auth_sub">{t("login_subheader")}</div>
            <div className="spacer-medium"></div>
            <img src="/auth/sso_image.svg" alt="IFRIC SSO image" height={106}/>
            <div className="spacer-medium"></div>
          </div>
          <form onSubmit={handleSubmit} className="auth_form_container">
            {messageInfo.text && (
              <Message
                severity={messageInfo.severity}
                text={messageInfo.text}
              />
            )}
            <div className="auth_form_field">
              <label htmlFor="email">{t("email")}</label>
              <div className="auth_form_icon_wrapper">
                <EmailIcon />
                <InputText
                  className="form_input_field"
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  required
                  placeholder={t("enter_your_email")}
                />
              </div>
              {emailError && (
                <label htmlFor="email" className="error_message">
                  {emailError}
                </label>
              )}
            </div>

            <div className="auth_form_field">
              <label htmlFor="password">{t("password")}</label>
              <div className="auth_form_icon_wrapper">
                <PasswordIcon />
                <Password
                  className="auth_password_field"
                  inputId="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  toggleMask
                  feedback={false}
                  inputClassName="form_input_field"
                  required
                  placeholder={t("enter_your_password")}
                />
              </div>
            </div>
            <div className="form_field">
              <div className="auth_flex_space_between mobile_text_small">
                <div className="checkbox_wrapper">
                  <Checkbox
                    checked={remember}
                    onChange={(e) => setRemember(e.checked || false)}
                    inputId="remember-checkbox"
                  />
                  <label htmlFor="remember-checkbox">{t("remember_me")}</label>
                </div>

                <Link
                  className="text_link"
                  href="https://platform.ifric.org/forgot-password"
                >
                  {t("forgotten_password")}
                </Link>
              </div>
            </div>
            <div className="auth_submit_wrapper">
              <button className="auth_submit_button" type="submit" disabled={loading}>
                {loading && <div className="spinner"></div>}
                {!loading && t("login")}
              </button>
            </div>
          </form>

        </div>
        <div className="auth_form_footer">
          <p className="text-align-center">
            {t("new_to_ifric")}{" "}
            <Link className="text_link" href="https://platform.ifric.org/auth/register">
              {t("create_account")}
            </Link>
          </p>
        </div>
        </div>
        <div className="auth_safety_text">
        {PasswordIcon()}
        <div>{t("safety_text")}</div>
      </div>
    </>
  );
}

export default LoginForm;