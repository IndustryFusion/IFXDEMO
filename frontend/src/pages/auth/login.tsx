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

import React, { useRef } from "react";
import { Toast } from "primereact/toast";
import LoginForm from "@/components/auth/login-form";
import "../../styles/login-ifric-style.css";

const LoginPage: React.FC = () => {
    const toast = useRef<Toast>(null);

    return (
        <div className="login-container">
            <Toast ref={toast} />
            <div className="login-form">
                <LoginForm toast={toast} />
            </div>
            <div className="login-image"></div>
        </div>
    );
};

export default LoginPage;
