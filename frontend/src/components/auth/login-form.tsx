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
        const loginData = response.data.data;
        await storeAccessGroup(loginData);
        // await storeInvoiceAndBilling(loginData);
        showMessage("success", "Login successful!");
        setTimeout(() => {
          router.push(`/dashboard`);
        }, 1000);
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

  const EmailIcon = () => {
    return (
      <svg width="17" height="17" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1.33337 4L5.94205 6.61131C7.64111 7.574 8.35897 7.574 10.058 6.61131L14.6667 4" stroke="currentColor" strokeLinejoin="round" />
        <path d="M1.34389 8.9839C1.38747 11.0276 1.40926 12.0494 2.16335 12.8064C2.91743 13.5634 3.96693 13.5897 6.06593 13.6424C7.35957 13.675 8.64051 13.675 9.93417 13.6424C12.0332 13.5897 13.0826 13.5634 13.8368 12.8064C14.5908 12.0494 14.6126 11.0276 14.6562 8.9839C14.6702 8.32676 14.6702 7.67356 14.6562 7.01643C14.6126 4.97274 14.5908 3.95089 13.8368 3.19394C13.0826 2.43698 12.0332 2.41062 9.93417 2.35788C8.64051 2.32537 7.35957 2.32537 6.06592 2.35787C3.96693 2.4106 2.91743 2.43697 2.16334 3.19393C1.40925 3.95088 1.38747 4.97273 1.34388 7.01643C1.32987 7.67356 1.32987 8.32676 1.34389 8.9839Z" stroke="currentColor" strokeLinejoin="round" />
      </svg>

    )
  }
  const PasswordIcon = () => {
    return (
      <svg width="17" height="17" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.66663 7.3335L6.33329 8.00016M6.33329 8.00016L6.99996 8.66683M6.33329 8.00016L6.99996 7.3335M6.33329 8.00016L5.66663 8.66683" stroke="currentColor" strokeLinecap="round" />
        <path d="M2.33337 7.3335L3.00004 8.00016M3.00004 8.00016L3.66671 8.66683M3.00004 8.00016L3.66671 7.3335M3.00004 8.00016L2.33337 8.66683" stroke="currentColor" strokeLinecap="round" />
        <path d="M9 7.3335L9.66667 8.00016M9.66667 8.00016L10.3333 8.66683M9.66667 8.00016L10.3333 7.3335M9.66667 8.00016L9 8.66683" stroke="currentColor" strokeLinecap="round" />
        <path d="M12.3334 7.3335L13 8.00016M13 8.00016L13.6667 8.66683M13 8.00016L13.6667 7.3335M13 8.00016L12.3334 8.66683" stroke="currentColor" strokeLinecap="round" />
        <path d="M13.0893 10.6668C11.9674 12.5357 10.0713 13.748 8.9374 14.3464C8.53267 14.56 8.33034 14.6668 8.00007 14.6668C7.6698 14.6668 7.46747 14.56 7.06274 14.3464C5.92878 13.748 4.03275 12.5357 2.91088 10.6668M14 5.3335C13.9991 4.36353 13.9843 3.85943 13.7307 3.52369C13.4613 3.16702 12.8521 2.99387 11.6339 2.64756C10.8015 2.41096 10.0678 2.12592 9.4816 1.86569C8.68234 1.5109 8.28274 1.3335 8.00007 1.3335C7.7174 1.3335 7.3178 1.5109 6.51854 1.86569C5.93233 2.12592 5.19863 2.41096 4.36629 2.64756C3.14802 2.99387 2.53888 3.16702 2.26948 3.52369C2.01588 3.85943 2.001 4.36353 2.00012 5.3335" stroke="currentColor" strokeLinecap="round" />
      </svg>

    )
  }

  return (
    <>
      <div className="auth_form_wrapper">
        <div className="auth_form_padding">
          <div className="text-align-center">
            <h1 className="auth_title">{t("welcome_back")}</h1>
            <div className="spacer-xsmall"></div>
            <div className="auth_sub">{t("login_subheader")}</div>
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
                {EmailIcon()}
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
                {PasswordIcon()}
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