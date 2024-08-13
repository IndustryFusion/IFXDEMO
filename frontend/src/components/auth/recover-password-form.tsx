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
import "../../styles/recover-password.css";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Message } from "primereact/message";
import { MdLockReset } from "react-icons/md";

function RecoverPasswordForm() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [formValues, setFormValues] = useState({
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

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
      setError("New Password and Confirm Password do not match!");
    } else {
      setError("");
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Check if new and confirm passwords match
    if (formValues.newPassword !== formValues.confirmPassword) {
      setError("New Password and Confirm Password do not match!");
      return;
    }

    // Simulate backend values
    const simulatedBackend = {
      email: "test@test.com",
      currentPassword: "test123",
    };

    if (formValues.email !== simulatedBackend.email) {
      setError("Invalid email, please enter your email correctly.");
    } else if (
      formValues.currentPassword !== simulatedBackend.currentPassword
    ) {
      setError(
        "Invalid current password, please enter your current password correctly."
      );
    } else {
      console.log(formValues);
      setError("");
      setVisible(true);

      setFormValues({
        email: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  };

  return (
    <section className="section_reset_password">
      <div className="page-wrapper">
        <div className="padding-global">
          <div className="form_wrapper">
            <div className="text-align-center">
              <div className="title_wrapper">
                <MdLockReset className="reset_icon" />
                <h1 className="recovery_title">Reset Your Password</h1>
              </div>
              <div className="spacer-xsmall"></div>
              <div className="subtext">
                Please check your email for the temporary password.
              </div>
            </div>
            <div className="spacer-medium"></div>
            <form onSubmit={handleSubmit}>
              {error && <Message severity="error" text={error} />}
              <div className="form_field">
                <InputText
                  type="email"
                  name="email"
                  placeholder="Email Address*"
                  autoComplete="email"
                  required
                  value={formValues.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form_field">
                <Password
                  name="currentPassword"
                  toggleMask
                  feedback={false}
                  placeholder="Current / Temporary Password*"
                  required
                  value={formValues.currentPassword}
                  onChange={handleChange}
                />
              </div>
              <div className="form_field">
                <Password
                  name="newPassword"
                  toggleMask
                  placeholder="New Password*"
                  required
                  value={formValues.newPassword}
                  onChange={handleChange}
                  onBlur={validatePasswords}
                />
              </div>
              <div className="form_field">
                <Password
                  name="confirmPassword"
                  toggleMask
                  feedback={false}
                  placeholder="Confirm New Password*"
                  required
                  value={formValues.confirmPassword}
                  onChange={handleChange}
                  onBlur={validatePasswords}
                />
              </div>
              <Button label="Submit" type="submit" />
            </form>
            <div className="spacer-small"></div>
            <a href="/auth/login" className="text_link">
              Go back to login
            </a>
            <Dialog
              visible={visible}
              header="Password updated"
              modal
              onHide={() => setVisible(false)}
            >
              <div className="reset_successful_popup">
                <Button
                  label="Go back and login again"
                  onClick={() => router.push("/auth/login")}
                />
              </div>
            </Dialog>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RecoverPasswordForm;
