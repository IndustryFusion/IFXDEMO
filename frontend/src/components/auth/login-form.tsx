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

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { login, recoverPasswordEmail } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { InputSwitch } from "primereact/inputswitch";
import Link from "next/link";
import { Message } from "primereact/message";
import { validateEmail } from "@/utility/validationUtils";
import Image from "next/image";
import "../../app/globals.css";
import "../../styles/login-form.css";
import { storeAccessGroup, getAccessGroup } from "@/utility/indexed-db";
import { jwtDecode } from 'jwt-decode'; 
import axios from "axios";
import { Toast } from "primereact/toast";

interface DecodedToken {
  exp: number; 
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const toast = useRef<Toast>(null);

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

  const validateToken = async () => {
    try {
      const response = await getAccessGroup();
      if (response && response.jwt_token) {
        const token = response.jwt_token;
        try {
          const decoded: DecodedToken = jwtDecode(token);
          const currentTime = Math.floor(Date.now() / 1000);
          if (decoded.exp > currentTime) {
            // Token is not expired yet
            router.push("/dashboard");
          }
        } catch (error) {
          console.error('Failed to decode token:', error);
        }
      }
    } catch(err) {
      console.log("no access group data available");
    }
  }

  useEffect(() => {
    validateToken();
  }, [])

  // backend form validation ends
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // frontend form validation starts
  const [emailError, setEmailError] = useState<string>("");
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };
  const handleEmailBlur = () => {
    if (email) {
      setEmailError(validateEmail(email));
    }
  };
  // frontend form validation ends

  const handleRecoverPassword = async (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    if (!email) {
      showMessage("error", "Please enter your email address.");
      return;
    }

    try {
      const response = await recoverPasswordEmail(email,toast);
      if (response.data && response.data.success) {
        showMessage(
          "success",
          "Password recovery email sent. Please check your inbox."
        );
        setTimeout(() => {
          router.push(`/recover-password?email=${encodeURIComponent(email)}`);
        }, 500);
      } else {
        showMessage(
          "error",
          response.data.message ||
            "Failed to send recovery email. Please try again."
        );
      }
    } catch (error) {
      console.error("Recover password error:", error);
      let errorMessage = "An unknown error occurred. Please try again";
      if (axios.isAxiosError(error) && error.response) {
        errorMessage = error.response.data.message;
      }
      showMessage("error", errorMessage);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (emailError) {
      showMessage("error", "Please fix the errors before proceeding!");
      return;
    }

    try {
      setLoading(true);
      const response = await login(email, password,toast);
      if (response.data && response.data.status === 200 && response.data.data) {
        const loginData = response.data.data;
        await storeAccessGroup(loginData);
        showMessage("success", "Login successful!");
        setTimeout(() => {
          router.push(`/asset-overview`);
        }, 500);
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
      setLoading(false);
      showMessage("error", errorMessage);
    }
  };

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
          <h1 className="auth_title">Welcome Back!</h1>
          <div className="spacer-xsmall"></div>
          <div className="subtext">Login to your account.</div>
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
                  className="input-field"
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  required
                />
                <label htmlFor="email">Email</label>
              </div>
              {emailError && (
                <label htmlFor="email" className="error_message">
                  {emailError}
                </label>
              )}
            </div>

            <div className="form_field">
              <div className="p-field p-float-label ">
                <Password
                  className="input-field password-container"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  toggleMask
                  feedback={false}
                  inputClassName="password-input"
                  required
                />
                <label htmlFor="password">Password</label>
              </div>
            </div>
            <div className="form_field">
              <div className="flex_spacebetween">
                <div className="switch_wrapper">
                  <InputSwitch
                    checked={remember}
                    onChange={(e) => setRemember(e.value)}
                    aria-label="Remember me"
                    inputId="remember-checkbox"
                  />
                  <label htmlFor="remember-checkbox">Remember me</label>
                </div>

                <Link
                  className="text_link"
                  onClick={handleRecoverPassword}
                  href="/recover-password"
                >
                  Recover Password
                </Link>
              </div>
            </div>
            <button className="action_button" type="submit" disabled={loading}>
              {loading && <div className="spinner"></div>}
              {!loading && "Log in"}
            </button>
          </form>
          <p className="text-align-center">
            Don't have an account?{" "}
            <Link className="text_link" href="/auth/register">
              Sign up!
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

export default LoginForm;
