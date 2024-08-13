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

import React from "react";
import ResetPasswordForm from "@/components/auth/reset-password-form";
import "../../../styles/reset.css";
import { ToastProps } from "../../../interfaces/toast";
import { Toast } from "primereact/toast";
import { useRef } from "react";

const ResetPasswordPage: React.FC= ({  }) => {
    const toast = useRef<Toast>(null);
    return (
        <div className="reset-password-container">
            <Toast ref={toast} />
            <div className="reset-password-form">
                <ResetPasswordForm toast={toast} />
            </div>
            <div className="reset-image"></div>
        </div>
    );
};

export default ResetPasswordPage;
