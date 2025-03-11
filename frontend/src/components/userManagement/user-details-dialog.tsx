import React, { useState, useRef, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import AddUserTable from "@/components/userManagement/addUserTable";
import GroupManagementTable from "@/components/userManagement/groupManagementTable";
import { showToast } from "@/utility/toast";
import axios from "axios";
import { getAccessGroup } from "@/utility/indexed-db";
import { Button } from 'primereact/button';
import { updateUserAccessGroup, getUserProductAccess, getCompanyAccessGroup, getAccessGroupById } from '@/utility/auth';
import { getProductName, getUserDetails } from '@/utility/setting';

const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}

interface UserDetailsDialogProps {
  visible: boolean;
  onHide: () => void;
  userId: string;
}

const UserDetailsDialog: React.FC<UserDetailsDialogProps> = ({
  visible,
  onHide,
  userId,
}) => {
  const [userData, setUserData] = useState<Record<string, any>[]>([]);
  const [userCredentials, setUserCredentials] = useState<Record<string, any>>({
    user_name: "",
    last_active: "",
    user_email: "",
  });
  const toast = useRef<Toast>(null);

  useEffect(() => {
    if (userId && visible) {
      fetchUserDetails();
    }
  }, [userId, visible]);

  const handleProductAccessUpdate = async () => {
    try {
      const response = await updateUserAccessGroup(userId, userData);
      if(response?.data.status == 204) {
        showToast(toast, 'success', 'Success', 'User Product Access Updated Successfully');
      } else {
        showToast(toast, 'warn', 'warn', response?.data.message);
      } 
    } catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Save Company Product Access group");
      }
    }
  };

  const fetchUserDetails = async () => {
    try {
      const data = await getAccessGroup();
      const dataToSend = {
        user_email: data.user_email,
        company_ifric_id: data.company_ifric_id,
      };

      const response = await getUserDetails(dataToSend);
    
       if(response && response.data && Array.isArray(response.data) && response.data.length > 0) {
        const userDetail = response.data[0];
        setUserCredentials({
          user_email: userDetail.user_email,
          user_name: userDetail.user_name,
          last_active: userDetail.last_active || "",
        });
        const products: Product[] = [];
        const userProductAccessResponse = await getUserProductAccess(userId);
        if(userProductAccessResponse && userProductAccessResponse.data.length > 0) {
          if(data) {
            const companyAccessData = await getCompanyAccessGroup(data.company_ifric_id);
          
            if(companyAccessData && companyAccessData.data.length > 0) {
              let product_roles = companyAccessData.data.map((group:{group_name:string}) => group.group_name);
              for(let i = 0; i < userProductAccessResponse.data.length; i++) {
                const [fetchProductName, fetchAccessGroupName] = await Promise.all([
                  getProductName(userProductAccessResponse.data[i].product_id),
                  getAccessGroupById(userProductAccessResponse.data[i].access_group_id)
                ]);

                if(fetchProductName && fetchProductName.data && fetchAccessGroupName && fetchAccessGroupName.data) {
                  products.push({
                    product: fetchProductName.data.product_name,
                    product_roles,
                    last_active: "Jul 23, 2024",
                    user_role: fetchAccessGroupName.data.group_name,
                  });
                }
              }
            }
          } else {
            showToast(
              toast,
              "error",
              "Error",
              "Failed to Fetch Storage Data -> Re-Login"
            );
          }
        } else {
          showToast(
            toast,
            "error",
            "Error",
            "Failed to Fetch User Product Access"
          );
        }
        setUserData(products);
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Fetch User Details");
      }
    }
  };

  const header = () => (
    <h3 className="user-details-header m-0">User Details</h3>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={header}
      style={{ width: "80vw" }}
      modal
    >
      <Toast ref={toast} />
      <div
        className="user-details-dialog ml-3"
        style={{ justifyContent: "center" }}
      >
        <p style={{ marginBottom: "25px" }}>{userCredentials.last_active}</p>
        <div className="flex flex-column md:flex-row gap-4">
          <div className="user-info-container md:w-4">
            <div className="user-info-content">
              <div className="user-details-name-profile">
                <span className="user-name">
                  {userCredentials.user_name?.[0]}
                </span>
              </div>
              <div>
                <p className="m-0 user-info-label">Full Name</p>
                <p className="user-info-text">{userCredentials?.user_name}</p>
              </div>
              <div>
                <p className="m-0 user-info-label">Email address</p>
                <p className="user-info-text">{userCredentials.user_email}</p>
              </div>
            </div>
          </div>
          <div className="product-access-container md:w-8">
            <div>
              <div className="flex justify-content-between add-group-header">
                <p className="m-0 add-user-subheading">Product access</p>
              </div>
              <p className="add-user-para">
                Manage existing product roles and product access.
              </p>
              <AddUserTable
                hideColumn={false}
                userData={userData}
                saveUserData={setUserData}
                tableWidth="100%"
              />
              {/* <div>
                <Button
                  className="add-group-btn ml-7 black_button_hover"
                  onClick={() => handleProductAccessUpdate()}
                >
                  Update Product Access
                  <img
                    className="ml-2"
                    src="/checkmark-add.svg"
                    alt="checkmark-add"
                  />
                </Button>
              </div> */}
              <div
                className="flex justify-content-between add-group-header mt-3"
                style={{ width: "100%" }}
              >
                <p className="m-0 add-user-subheading">Group membership</p>
              </div>
              <p className="add-user-para">
                Use groups to manage permissions, restrictions, and product
                access
              </p>
              <GroupManagementTable userData={userData} />
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default UserDetailsDialog;
