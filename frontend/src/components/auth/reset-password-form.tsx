import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { showToast } from "@/utility/toast";
import { verifyTemporaryCredentials } from "@/services/auth/auth-service";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import Image from "next/image";
import { ToastProps } from "@/interfaces/toast";
import "../../styles/reset-password-form.css";
const DPP_CREATOR_FRONTENDIP = process.env.NEXT_PUBLIC_DPP_CREATOR_IP;
const ResetPasswordForm: React.FC<ToastProps> = ({ toast }) => {
  const [email, setEmail] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await verifyTemporaryCredentials(
        email,
        tempPassword,
        newPassword
      );
      console.log("response777", response);
      if (response.status === 204) {
        showToast(toast, "success", "Success", response.message);
        setTimeout(() => {
          router.push('/asset-overview');
        }, 1000);
      } else {
        showToast(toast, "error", "Error", response.message );
      }
    } catch (error) {
      if (error instanceof Error) {
        showToast(
            toast,
            "error",
            "Password Reset Failed",
            error.message 
        );
      } else {
        showToast(
            toast,
            "error",
            "Password Reset Failed",
            "An unknown error occurred." 
        );
      }
    }
  };

  const handleCancel = () => {
    router.push("/auth/login");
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
        <h1>Reset Password</h1>
        <p>Enter your temporary credentials and new password</p>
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
        <div className="p-field p-float-label password-container">
          <Password
            className="input-field"
            id="tempPassword"
            value={tempPassword}
            onChange={(e) => setTempPassword(e.target.value)}
            toggleMask
            promptLabel="Enter your temporary password"
            weakLabel="Weak"
            mediumLabel="Medium"
            strongLabel="Strong"
            required
          />
          <label htmlFor="tempPassword">Temporary Password</label>
        </div>
        <div className="p-field p-float-label password-container">
          <Password
            className="input-field"
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            toggleMask
            promptLabel="Enter your new password"
            weakLabel="Weak"
            mediumLabel="Medium"
            strongLabel="Strong"
            required
          />
          <label htmlFor="newPassword">New Password</label>
        </div>
        <div className="button-group">
          <Button
            label="Save"
            type="submit"
            className="btn"
          />
          <Button
            label="Cancel"
            className="btn btn-cancel"
            onClick={handleCancel}
          />
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordForm;
