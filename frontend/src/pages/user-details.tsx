import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import AddUserTable from "@/components/userManagement/addUserTable";
import GroupManagementTable from "@/components/userManagement/groupManagementTable";
import { useState, useRef, useEffect } from "react";
import "../styles/add-user.css";
import { useRouter } from 'next/router';
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import axios from "axios";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";

const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}

const UserDetails = () => {
  const router = useRouter();
  const { userId } = router.query;
  const [isSidebarExpand, setSidebarExpand] = useState(true);
  const [userData, setUserData] = useState<Record<string, any>[]>([]);
  const [userCredentails, setUserCredentails] = useState<Record<string, any>>({
    user_name: '',
    last_active: '',
    user_email: ''
  });
  const toast = useRef<Toast>(null);
  const companyIfricId = useSelector((state: RootState) => state.auth.companyIfricId);

  const handleProductAccessUpdate = async() => {
    try {
      const response = await axios.patch(`${REGISTRY_API_URL}/auth/update-user-access-group/${userId}`,
        userData,
        {
          headers: {
            "Content-Type": "application/json",
          },
      })

      if(response.data.status == 204) {
        showToast(toast, 'success', 'Success', 'User Product Access Updated Successfully');
      } else {
        showToast(toast, 'warn', 'warn', response.data.message);
      } 
    } catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Save Company Product Access group");
      }
    }
  }

  const fetchUserDetails = async() => {
    try {
      const response = await axios.get(`${REGISTRY_API_URL}/auth/get-user-details/${userId}`,{
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if(response.data) {
        let obj = {
          user_email: response.data.user_email,
          user_name: response.data.user_name,
          last_active: response.data.last_active
        };
        setUserCredentails(obj);
        const products: Product[] = [];
        const userProductAccessResponse = await axios.get(`${REGISTRY_API_URL}/auth/get-user-product-access/${userId}`,{
          headers: {
            "Content-Type": "application/json",
          },
        });

        if(userProductAccessResponse.data.length > 0) {
          const companyAccessData = await axios.get(`${REGISTRY_API_URL}/auth/get-company-access-group/${companyIfricId}`,{
            headers: {
              "Content-Type": "application/json",
            },
          });

          if(companyAccessData.data.length > 0) {
            let product_roles = [];
            for(let i = 0; i < companyAccessData.data.length; i++) {
              product_roles.push(companyAccessData.data[i].group_name);
            }
            for(let i = 0; i < userProductAccessResponse.data.length; i++) {
              const fetchProductName = await axios.get(`${REGISTRY_API_URL}/auth/get-product-name/${userProductAccessResponse.data[i].product_id}`,{
                headers: {
                  "Content-Type": "application/json",
                },
              })

              const fetchAccessGroupName = await axios.get(`${REGISTRY_API_URL}/auth/get-access-group/${userProductAccessResponse.data[i].access_group_id}`,{
                headers: {
                  "Content-Type": "application/json",
                },
              })
              if(fetchProductName.data && fetchAccessGroupName.data) {
                products.push({
                  product: fetchProductName.data.product_name,
                  product_roles,
                  last_active:"Jul 23, 2024",
                  user_role: fetchAccessGroupName.data.group_name
                })
              }
            }
          }
        }

        setUserData(products);
      }
    }catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Fetch User Details");
      }
    }
  }

  useEffect(() => {
    if(userId) {
      fetchUserDetails();
    }
  },[userId])


  return (
    <>
      <Toast ref={toast} />
      <div className="flex ">
        <div className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}>
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className="sync-history-container" style={{ width: "100%" }}>
          <Navbar navHeader="User Details" />
          <div className="add-user-container">
            <h2 style={{marginBottom:"40px"}}>{userCredentails.user_name}</h2>
            <p style={{marginBottom:"25px"}}>{userCredentails.last_active}</p>
            <div className="flex gap-2">
              <div className="user-info-container">
                <div className="user-info-content">
                  <div className="user-name-profile">
                    <span className="user-name">L</span>
                  </div>
                  <div>
                  <p className="m-0 user-info-label">Full Name</p>
                  <p className=" user-info-text">{userCredentails?.user_name}</p>
                </div>
                <div>
                  <p className="m-0 user-info-label">Email address</p>
                  <p className=" user-info-text">{userCredentails.user_email}</p>
                </div>
                <div>
                  <p className="m-0 user-info-label">Public name</p>
                  <p className=" user-info-text">{userCredentails.user_name}</p>
                </div>
                <button className="add-group-btn">Suggest Changes</button>
              </div>
              </div>
              <div className="product-access-container">
                <div>
                <div className="flex justify-content-between add-group-header">
                    <p className=" m-0 add-user-subheading">Product access</p>
                    {/* <div>
                      <button className="add-group-btn">Grant access</button>
                    </div> */}
                  </div>
                  <p className="add-user-para">Manage existing product roles and product access.</p>
                  <AddUserTable 
                  hideColumn={false}
                  userData={userData}
                  saveUserData={setUserData}
                  tableWidth="60%"
                  />
                  <div className="flex justify-content-between add-group-header">
                    <p className=" m-0 add-user-subheading">Group membership</p>
                    <div>
                      <button className="add-group-btn" onClick={() => handleProductAccessUpdate()}>Update Product Access</button>
                    </div>
                  </div>
                  <p className="add-user-para">
                    Use groups to manage permissions, restrictions, and product
                    access
                  </p>
                  <GroupManagementTable userData={userData}/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDetails;
