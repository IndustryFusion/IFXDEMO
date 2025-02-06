import { useState, useEffect, useRef } from "react";
import { clearIndexedDbOnLogout, getAccessGroup } from "@/utility/indexed-db";
import { AxiosError } from "axios";
import { validateEmail, validatePassword } from "../../utility/validationUtils";
import { InputText } from "primereact/inputtext";
import Image from "next/image";
import { logout } from "@/services/auth/auth-service";
import { Password } from "primereact/password";
import { useRouter } from "next/router";
import { Divider } from "primereact/divider";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import AddUserTable from "../userManagement/addUserTable";
import "../../styles/settings/profile-content.css";
import "../../styles/settings/settings.css";
import { fetchCompanyProduct, fetchCompanyAccessGroup, getProductName, updateCompanyUser, getUserDetails, getUserProductAccessGroup, getAccessGroupById, updateUserAccessGroup } from "@/utility/setting";
import { Image as PrimeReactImage } from 'primereact/image';
import { updateAccessGroupField } from "@/utility/indexed-db";
import { useDispatch } from "react-redux";
import { updateUserName, updateUserImage } from "@/redux/dashboard/dashboardSlice";
import axios from "axios";
import { useTranslation } from "react-i18next";

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}
const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

const ProfileContent: React.FC<any> = () => {
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userImage, setUserImage] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [oldTableData, setOldTableData] = useState<Record<string, any>[]>([]);
  const [tableData, setTableData] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<{
    user_name: string;
    user_email: string;
    user_password: string;
    user_image: string | null;
  } | null>(null);
  const [userId, setUserId] = useState("");
  const [selectedUserImage, setSelectedUserImage] = useState<File | null>(null);
  const dispatch = useDispatch();
  const { t } = useTranslation("auth");

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      // Fetch initial user details
      const data = await getAccessGroup();

      const dataToSend = {
        user_email: data.user_email,
        company_ifric_id: data.company_ifric_id,
      };

      // Fetch user data
      const response = await getUserDetails(dataToSend);

      const userData = response?.data[0];
      setUserData({
        user_email: userData.user_email,
        user_name: userData.user_name,
        user_password: userData.user_password,
        user_image: userData.user_image ? userData.user_image : null
      });
      setName(userData.user_name);
      setEmail(userData.user_email);
      setUserId(userData._id);
      setUserImage(userData.user_image ? userData.user_image : null)

      // Fetch user product access data after setting userId
      const userProductAccessResponse = await getUserProductAccessGroup(userData._id);
      const products: Product[] = [];

      if (userProductAccessResponse && userProductAccessResponse.data.length > 0) {
        // Fetch company access group data
        const companyAccessData = await fetchCompanyAccessGroup(data.company_ifric_id);

        if (companyAccessData && companyAccessData.data.length > 0) {
          const product_roles = companyAccessData.data.map(
            (group: any) => group.group_name
          );

          for (const access of userProductAccessResponse.data) {
            const fetchProductName = await getProductName(access.product_id);
            const fetchAccessGroupName = await getAccessGroupById(access.access_group_id);

            if (fetchProductName && fetchAccessGroupName && fetchProductName.data && fetchAccessGroupName.data) {
              products.push({
                product: fetchProductName.data.product_name,
                product_roles,
                last_active: "Jul 23, 2024", // Example date, you might want to calculate this dynamically
                user_role: fetchAccessGroupName.data.group_name,
              });
            }
          }
        }
      } else {
        setLoading(false);
        showToast(
          toast,
          "error",
          "Error",
          "Failed to Fetch Storage Data -> Re-Login"
        );
      }

      setTableData(products);
      setOldTableData(products);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Fetch User Details");
      }
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const handleLogout = async () => {
    try {
      if (userData?.user_email) {
        await clearIndexedDbOnLogout();
        showToast(
          toast,
          "success",
          "Logout Successful",
          "You have been logged out"
        );
        setTimeout(() => {
          router.push("/auth/login");
        }, 500);
      } else {
        showToast(toast, "error", "Logout Failed", "User email not found");
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Logout Failed", error.response?.data.message);
      } else {
        showToast(toast, "error", "Logout Failed", "An error occurred during logout");
      }
    }
  };

  const handleProductAccessUpdate = async () => {
    const data = await getAccessGroup();
    if (data.access_group_Ifric_Dashboard.update === false) {
      showToast(
        toast,
        "warn",
        "Warning",
        "You dont have permission to modify access!"
      );
      return;
    }
    try {
      const response = await updateUserAccessGroup(userId, tableData);

      if (response && response.data.status == 204) {
        showToast(
          toast,
          "success",
          "Success",
          "User Product Access Updated Successfully"
        );
        setOldTableData(tableData);
      } else {
        showToast(toast, "warn", "warn", response?.data.message);
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Save Company Product Access group");
      }
    }
  };

  const handleEmailVerification = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    if (emailError || email === "") {
      showToast(
        toast,
        "error",
        "Error",
        "Please fix the errors before proceeding!"
      );
      return;
    }
    setEmailVerified(true);

  };

  const handleSave = async () => {
    if (editMode || selectedUserImage) {
      if (userData?.user_email !== email && !emailVerified) {
        showToast(toast, "error", "Error", "Verify email and try again");
  
        return;
      }
      if (newPassword) {
        if (passwordError) {
          showToast(
            toast,
            "error",
            "Error",
            "Please fix the errors before proceeding!"
          );
          return;
        }
      }
      if (name === "") {
        showToast(
          toast,
          "error",
          "Error",
          "Please fix the errors before proceeding!"
        );
        return;
      }
      try {
        const data = await getAccessGroup();
        const dataToSend = {
          user_name: name,
          //user_email: email,  modify this once email verification is implemented
          old_password: userData?.user_password,
          new_password: newPassword ? newPassword : userData?.user_password,
          jwt_token: data.jwt_token,
          company_ifric_id: data.company_ifric_id,
          user_id: userId,
          user_image: selectedUserImage
        };
        const response = await updateCompanyUser(dataToSend);
        if (response && response.data.status == 204) {
          setUserData({
            user_name: dataToSend.user_name,
            user_email: email, //modify this once email verification is implemented
            user_password: newPassword
              ? newPassword
              : userData?.user_password || newPassword,
            user_image: userData?.user_image ? userData.user_image : null
          });
          setEditMode(false);
          showToast(
            toast,
            "success",
            "Success",
            "User Details Updated. Please log in again"
          );

          //update user name in indexed db if it is changed
          if(name.length > 0 && (userData?.user_name !== name)) {
            updateAccessGroupField("user_name", name);
            dispatch(updateUserName(name));
          } else if(email.length > 0 && userData?.user_email !== email) {
            updateAccessGroupField("user_email", email);
          }

          //update user image in navbar if it is updated
          if(selectedUserImage) {
            dispatch(updateUserImage(userData?.user_image));
          }
          
          if(newPassword.length > 0) {
            setNewPassword("");
            setTimeout(() => {
              handleLogout();
            }, 2000);
          }
        } else {
          showToast(toast, "warn", "warn", response?.data.message);
        }
      } catch (error: any) {

        if (error instanceof AxiosError) {
          showToast(toast, "error", "Error", error.response?.data.message);
        } else {
          showToast(toast, "error", "Error", "Unable to update user details!");
        }
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedUserImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData((prevData) => ({
          ...prevData,
          user_image: reader.result as string 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const isChanged = () => {
    return (
      userData?.user_email !== email ||
      userData?.user_name !== name ||
      newPassword || userData?.user_image !== userImage
    );
  };
  //frontend form validation starts
  const [emailError, setEmailError] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const handleEmailBlur = () => {
    if (email) {
      setEmailError(validateEmail(email,t));
    }
  };

  const handlePasswordBlur = () => {
    if (newPassword) {
      setPasswordError(validatePassword(newPassword,t));
    }
  };

  //frontendform validation ends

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

  return (
    <div className="settings_tab_content">
      <Toast ref={toast} />
        <div className="profile_content_wrapper">
          <div className="profile_picture_wrapper">
            <div className="flex justify-content-center align-items-end gap-2">
              {
                (userData?.user_image && userData?.user_image.length > 0) ?
                <div className="user_avatar">
                  <PrimeReactImage src={userData.user_image} alt="Image" className="user_avatar_image" width="55" height="55" preview /> 
                </div>
                :
                <div className="user_avatar" style={{ 
                  backgroundColor: "black",
                  }}
                >
                  {userData?.user_name.charAt(0).toUpperCase()}
                </div>
              }
              <div style={{ cursor: "pointer"}}
                onClick={() => {
                  fileInputRef.current?.click()}} 
              >
                <img src="/settings/edit_icon.svg" alt="edit-icon"/>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                style={{ display: 'none' }} 
                onChange={(e) => handleFileUpload(e)} 
              />
            </div>
            {/* <div className="button_group">
              <button className="profile_btn profile-edit-btn" onClick={() => setEditMode(true)}>
                <img
                  alt="edit_icon"
                  width={20}
                  height={20}
                  src="/settings/edit_white.svg"
                ></img>
                <div>Edit</div>
              </button>
              {isChanged() && !loading && userData && (
                <button className="profile_btn is_save" onClick={handleSave}>
                  <img
                    alt="check_mark"
                    width={20}
                    height={20}
                    src="/settings/tick_white.svg"
                  ></img>
                  <div>Save</div>
                </button>
              )}
            </div> */}
          </div>
          <form action="" className="profile_form">
            <div className="profile_title">Full Name</div>
            <div className="spacer-small"></div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  id="name"
                  value={name || ""}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  disabled={!editMode}
                ></InputText>
                <label htmlFor="name">Username</label>
              </div>
              {!name && userData?.user_name && (
                <label htmlFor="name" className="error_message">
                  This field is required!
                </label>
              )}
            </div>
            <div className="divider"></div>
            <div className="profile_title">Contact Email</div>
            <div className="profile_description">
              Manage your account email for the invoices
            </div>
            <div className="spacer-small"></div>
            <div className="form_field">
              <div className="p-field p-float-label">
                <InputText
                  type="email"
                  id="email"
                  value={email || ""}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailVerified(false);
                  }}
                  onBlur={handleEmailBlur}
                  disabled={!editMode}
                  required
                ></InputText>
                <label htmlFor="email">Email</label>
              </div>
              {!email && userData?.user_email && (
                <label htmlFor="email" className="error_message">
                  This field is required!
                </label>
              )}
              {emailError && (
                <label htmlFor="email" className="error_message">
                  {emailError}
                </label>
              )}
            </div>
            {userData && userData.user_email !== email && !emailError  && (
              <div className="button_group align_right">
                <button
                  className="profile_btn verify-email-btn"
                  onClick={handleEmailVerification}
                  disabled={emailVerified}
                >
                  {!emailVerified && <div>Verify Email</div>}
                  {emailVerified && <div>Email Verified</div>}
                </button>
              </div>
            )}
            <div className="divider"></div>
            <div className="profile_title">Password</div>
            <div className="profile_description">
              Modify your current password
            </div>
            <div className="spacer-small"></div>
            <div className="password_wrapper">
              <div className="form_field">
                <div className="p-field p-float-label">
                  <Password
                    id="currentPassword"
                    toggleMask
                    feedback={false}
                    value={userData?.user_password || ""}
                    required
                    disabled
                    className="profile_password_field"
                  />
                  <label htmlFor="currentPassword">Current Password</label>
                </div>
              </div>
              <div className="form_field">
                <div className="p-field p-float-label">
                  <Password
                    id="newPassword"
                    toggleMask
                    feedback={true}
                    required
                    header={""}
                    footer={footer}
                    value={newPassword || ""}
                    onChange={(e) => setNewPassword(e.target.value)}
                    weakLabel="Weak"
                    mediumLabel="Medium"
                    strongLabel="Strong"
                    onBlur={handlePasswordBlur}
                    disabled={!editMode}
                    className="profile_password_field"
                  />
                  <label htmlFor="newPassword">New Password</label>
                </div>
                {passwordError && (
                  <label htmlFor="newPassword" className="error_message">
                    {passwordError}
                  </label>
                )}
              </div>
            </div>
          </form>
          <div className="divider"></div>
          <div className="product_access_wrapper">
            <div>
              <div className="profile_title">Product access</div>
              <div className="profile_description">
                Manage existing product roles and product access.
              </div>
            </div>
            {tableData && !loading && tableData !== oldTableData && (
              <div>
                <button
                  className="profile_btn update-access-btn"
                  onClick={() => handleProductAccessUpdate()}
                >
                  Update Access
                </button>
              </div>
            )}
          </div>
          <div className="product_access_table_wrapper">
            <AddUserTable
              hideColumn={false}
              userData={tableData}
              saveUserData={setTableData}
              tableWidth="100%"
            />
          </div>
        </div>
    </div>
  );
};

export default ProfileContent;
