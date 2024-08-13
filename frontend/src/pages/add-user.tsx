import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import AddUserTable from "@/components/userManagement/addUserTable";
import GroupManagementTable from "@/components/userManagement/groupManagementTable";
import { InputText } from "primereact/inputtext";
import { useState, useRef, useEffect } from "react";
import "../styles/add-user.css";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { Password } from "primereact/password";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import axios from "axios";

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}

const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

const AddUser = () => {
  const [isSidebarExpand, setSidebarExpand] = useState(true); 
  const [newUserData, setNewUserData] = useState<Record<string, any>[]>([]);
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const companyIfricId = useSelector((state: RootState) => state.auth.companyIfricId);
  const toast = useRef<Toast>(null);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const handleUserSave = async() => {
    try {
      if(name.length == 0) {
        showToast(toast, 'warn', 'Warning', 'Please Enter Name');
      } else if(email.length == 0) {
        showToast(toast, 'warn', 'Warning', 'Please Enter E-mail');
      } else if(password.length == 0) {
        showToast(toast, 'warn', 'Warning', 'Please Enter Password');
      } else if(!emailPattern.test(email)) {
        showToast(toast, 'warn', 'Warning', 'Please Enter a Valid E-mail');
      } else {
        const value = {
          user_name: name,
          user_email: email,
          user_password: password,
          company_ifric_id: companyIfricId,
          products: newUserData
        }
        const response = await axios.post(`${REGISTRY_API_URL}/auth/create-user`,
          value,
          {
            headers: {
              "Content-Type": "application/json",
            },
        })

        if(response.data.status == 201) {
          showToast(toast, 'success', 'Success', 'User Created Successfully');
        } else {
          showToast(toast, 'warn', 'warn', response.data.message);
        } 
      }
    } catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Save Company Product Access group");
      }
    }
  }

  const fetchProductAndAccess = async() => {
    try {
      const products: Product[] = [];
      const productResponse = await axios.get(`${REGISTRY_API_URL}/auth/get-company-products/${companyIfricId}`,{
        headers: {
          "Content-Type": "application/json",
        },
      });

      if(productResponse.data.length > 0) {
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
          for(let i = 0; i < productResponse.data.length; i++) {
            const fetchProductName = await axios.get(`${REGISTRY_API_URL}/auth/get-product-name/${productResponse.data[i].product_id}`,{
              headers: {
                "Content-Type": "application/json",
              },
            })
            if(fetchProductName.data) {
              products.push({
                product: fetchProductName.data.product_name,
                product_roles,
                last_active:"Jul 23, 2024",
                user_role: product_roles.find(key => key == 'read_only')
              })
            }
          }
        }
      }
      setNewUserData(products);
    } catch(err) {
      showToast(toast, "error", "Error", "Failed to fetch Company Product Access group");
    }
   }

   useEffect(() => {
    fetchProductAndAccess();
   },[])
  
  return (
    <>
      <Toast ref={toast} />
      <div className="flex ">
        <div
          className={isSidebarExpand ? "sidebar-container" : "collapse-sidebar"}
        >
          <Sidebar isOpen={isSidebarExpand} setIsOpen={setSidebarExpand} />
        </div>
        <div className="sync-history-container" style={{ width: "100%" }}>
          <Navbar navHeader="Add User" />
          <div className="add-user-container">
            <p className="m-0 add-user-heading">Invite people to ifric</p>
            <p className="add-user-para">
              Invite teammates to collaborate and use products in your
              organization. We'll ask new users to enter their personal details
              when they sign up
            </p>
            <div className="flex flex-column">
              <label className="label-text" htmlFor="name">
                Name <span className="star-icon">*</span>{" "}
              </label>
              <InputText
                type="email"
                placeholder="Invite by name..."
                className="email-input"
                onChange={(e) => setName(e.target.value)} 
              />
            </div>
            <div className="flex flex-column">
              <label className="label-text" htmlFor="email">
                Email addresses <span className="star-icon">*</span>{" "}
              </label>
              <InputText
                type="email"
                placeholder="Invite by email address..."
                className="email-input"
                onChange={(e) => setEmail(e.target.value)} 
              />
            </div>
            <div className="flex flex-column">
            <label className="label-text" htmlFor="password">
                Password <span className="star-icon">*</span>{" "}
              </label>
            <Password
             placeholder="password..."
            className="email-input"
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            toggleMask />
            </div>
            <AddUserTable 
            tableWidth ="60%"
            hideColumn={true} 
            userData={newUserData}
            saveUserData={setNewUserData}
            />
            <div className="flex justify-content-between add-group-header">
              <p className=" m-0 add-user-subheading">Group membership</p>
              <div>
                <button className="add-group-btn" onClick={() => handleUserSave()}>Create User</button>
              </div>
            </div>
            <p className="add-user-para">
              Use groups to manage permissions, restrictions, and product
              access.
            </p>
            <GroupManagementTable userData={newUserData}/>
          </div>
        </div>
      </div>
    </>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "overview",
        "placeholder",
      ])),
    },
  };
}

export default AddUser;
