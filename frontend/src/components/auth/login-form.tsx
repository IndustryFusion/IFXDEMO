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

import React, { useState } from "react";
import { useRouter } from "next/router";
import { showToast } from "@/utility/toast";
import { login } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import Image from "next/image";
import Link from "next/link";
import { ToastProps } from "@/interfaces/toast";
import { Toast } from "primereact/toast";
import "../../styles/login-form.css";
import { storeAccessGroup } from "@/utility/indexed-db";
import Cookies from "js-cookie";

const LoginForm: React.FC<ToastProps> = ({ toast }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const router = useRouter();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        try {
            const response = await login(email, password);
            if (response.data && response.data.status === 200 && response.data.data) {
                const { company_ifric_id, user_name, jwt_token,access_group ,user_email } = response.data.data;

                localStorage.setItem('user_name', user_name);
                localStorage.setItem('jwt_token', jwt_token);
                localStorage.setItem('company_ifric_id', company_ifric_id);
                localStorage.setItem('user_email', user_email);
                Cookies.set("login_flag", "true", { expires: 7 });
                storeAccessGroup(access_group);
                showToast(toast, "success", "Success", "Login successful!");
                setTimeout(() => {
                    router.push(`/dashboard`);
                }, 1000);
            } else {
                showToast(toast, "error", "Error", "Login failed. Please try again.");
            }
        } catch (error) {
            console.error("Login error:", error);
            let errorMessage = "An unknown error occurred.";
            
            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (typeof error === 'object' && error !== null) {
                errorMessage = JSON.stringify(error);
            }

            showToast(toast, "error", "Login Failed", errorMessage);
        }
    };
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
                <h1>Welcome Back</h1>
                <p>Login into your account</p>
            </div>
            <form
                onSubmit={handleSubmit}
                className="p-fluid form-container"
            >
                <div className="p-field p-float-label">
                    <InputText
                        className="input-field"
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label htmlFor="email">Email</label>
                </div>
                <div className="p-field p-float-label ">
                    <Password
                        className="input-field password-container"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        toggleMask
                        promptLabel="Enter your password"
                        weakLabel="Weak"
                        mediumLabel="Medium"
                        strongLabel="Strong"
                        inputClassName="password-input"
                        required
                    />
                    <label htmlFor="password">Password</label>
                </div>
                <div className="p-field-checkbox">
                    <label className="toggle-switch">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                        />
                        <span className="slider"></span>
                    </label>
                    <label htmlFor="remember">Remember me</label>
                    <a
                        href="/recover-password"
                        className="recover-password"
                    >
                        Recover Password
                    </a>
                </div>
                <Button
                    className="btn"
                    label="Log In"
                    type="submit"
                />
                <p className="sign-up">
                    Don&apos;t have an account?{" "}
                    <Link href="/auth/register">Sign up!</Link>
                </p>
            </form>
        </div>
    );
};

export default LoginForm;
