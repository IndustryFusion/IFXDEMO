import { useState, useEffect, useRef } from "react";
import { getAccessGroup } from "@/utility/indexed-db";
import Image from "next/image";
import { useRouter } from "next/router";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import "../../styles/settings/profile-content.css";
import "../../styles/settings/settings.css";
import { fetchCompanyAccessGroup, getProductName, getUserDetails, getUserProductAccessGroup, getAccessGroupById } from "@/utility/setting";
import { Image as PrimeReactImage } from 'primereact/image';
import axios from "axios";
import { useTranslation } from "react-i18next";
import { getCompanyDetailsByIfricId } from "@/utility/auth";
import LoadingCircle from "../loading-circle";

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}

interface CompanyDetails {
  _id: string;
  company_name: string;
  registration_number: string;
  company_ifric_id: string;
  address_1: string;
  city: string;
  country: string;
  zip: string;
  admin_name: string;
  position: string;
  email: string;
  company_size: string;
  password: string;
  company_verified: string;
  company_domain: string;
  meta_data: {
    created_at: string;
    updated_at: string;
    modified_by: string;
  };
  __v: number;
  zcrm_account_id: string;
  zcrm_contact_id: string;
  zsub_customer_id: string;
}

const ProfileContent: React.FC<any> = () => {
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const [tableData, setTableData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<{
    user_name: string;
    user_email: string;
    user_password: string;
    user_image: string | null;
  } | null>(null);
  const [companyDetails, setCompanyDetails] = useState<CompanyDetails>();
  const { t } = useTranslation("auth");

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const data = await getAccessGroup();
      const dataToSend = {
        user_email: data.user_email,
        company_ifric_id: data.company_ifric_id,
      };

      // Fetch user data
      const user = await getUserDetails(dataToSend);
      console.log("userData", user)
      const userData = user?.data[0];
      setUserData({
        user_email: userData.user_email,
        user_name: userData.user_name,
        user_password: userData.user_password,
        user_image: userData.user_image ? userData.user_image : null
      });
      const company = await getCompanyDetailsByIfricId(data.company_ifric_id);
      console.log("userData", company)
      setCompanyDetails(company?.data[0] || '');

      // Fetch user product access data after setting userId
      const userProductAccessResponse = await getUserProductAccessGroup(userData._id);
      console.log("userProductAccessResponse", userProductAccessResponse)
      const products: Product[] = [];

      if (userProductAccessResponse && userProductAccessResponse.data.length > 0) {
        // Fetch company access group data
        const companyAccessData = await fetchCompanyAccessGroup(data.company_ifric_id);

        console.log("companyAccessData", companyAccessData)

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
          console.log("products", products)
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
    }
    catch (error) {
      setLoading(false);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to Fetch User Details");
      }
    }
    finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserData();
  }, []);

  const renderProductAccess = (rowData: any) => {
    const options = rowData.product_roles.map((role: string) => ({
      name: role,
      product: rowData.product,
    }));

    const defaultValue =
      rowData.user_role.length > 0
        ? { name: rowData.user_role, product: rowData.product }
        : options[0];

    return (
      <div>
        {defaultValue.name}
      </div>
    );
  };

  const handleRoute = () => {
    window.open('https://platform.ifric.org/', '_blank');
  }



  return (
    <div className="settings_tab_content">
      <Toast ref={toast} />
      <div className="profile_content_wrapper">
        <div className="edit_profile_banner">
          <div>Your data are being fetched from IFRIC</div>
          <button className="edit_profile_button" onClick={handleRoute}>
            <div>Manage IFRIC Account</div>
            <Image src="/settings/open_new_window.svg" alt="Open new window" width={16} height={16} />
          </button>
        </div>
        {userData && companyDetails ? (
          <>
            <div className="profile_card">
              <div className="profile_card_title">Profile</div>
              <div className="profile_card_content">
                <div className="profile_avatar_wrapper">
                  <div>
                    {
                      (userData?.user_image && userData?.user_image.length > 0) ?
                        <div className="user_avatar_icon">
                          <PrimeReactImage src={userData.user_image} alt="Image" className="user_avatar_image" width="48" height="48" preview />
                        </div>
                        :
                        <div className="user_avatar_icon">
                          {userData?.user_name.charAt(0).toUpperCase()}
                        </div>
                    }
                  </div>
                  <div className="profile_card_field_wrapper">
                    <div className="profile_field_label">
                      Full name
                    </div>
                    <div className="profile_field">
                      {userData?.user_name}
                    </div>
                  </div>
                </div>
                <div className="profile_card_field_wrapper">
                  <div className="profile_field_label">
                    Contact Email (Account email to manage the invoices)
                  </div>
                  <div className="profile_field">
                    {userData?.user_email}
                  </div>
                </div>
              </div>
            </div>
            <div className="profile_company_wrapper">
              {companyDetails && (
                <div className="profile_card">
                  <div className="profile_card_title">Company Profile</div>
                  <div className="profile_avatar_wrapper">
                    <div>
                      <div className="user_avatar_icon company">
                        {companyDetails.company_name.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="profile_card_field_wrapper">
                      <div className="profile_field_label">
                        User name
                      </div>
                      <div className="profile_certified_field">
                        <div>{companyDetails.company_name}</div>
                        {companyDetails.company_verified === "verify" && (
                          <div className="profile_certified_wrapper">
                            <Image src="/plan_icons/certified_icon.svg" width={14} height={14} alt="certified icon" /> Verified</div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Admin Name</div>
                      <div className="profile_field">{companyDetails.admin_name}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Position</div>
                      <div className="profile_field">{companyDetails.position}</div>
                    </div>
                    <div className="profile_divider"></div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Registration Number</div>
                      <div className="profile_field">{companyDetails.registration_number}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Company Size</div>
                      <div className="profile_field">{companyDetails.company_size}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Company Size</div>
                      <div className="profile_field">{companyDetails.company_size}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Admin Email</div>
                      <div className="profile_field">{companyDetails.email}</div>
                    </div>
                    <div className="profile_divider"></div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Address</div>
                      <div className="profile_field">{companyDetails.address_1}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">ZIP</div>
                      <div className="profile_field">{companyDetails.zip}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">City</div>
                      <div className="profile_field">{companyDetails.city}</div>
                    </div>
                    <div className="company_details_cell">
                      <div className="profile_field_label">Country</div>
                      <div className="profile_field">{companyDetails.country}</div>
                    </div>
                  </div>
                </div>
              )}
              <div className="profile_card product_access">
                <div className="profile_card_title" style={{ marginBottom: '5px' }}>Product access</div>
                <div className="profile_field_label" style={{ fontSize: '16px' }}>
                  Manage existing product roles and product access.
                </div>
                {tableData && (
                  <table className="profile_product_access_table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Last Active</th>
                        <th>Product Roles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((product, index) => (
                        <tr key={index}>
                          <td className="profile_access_data_title">{product.product}</td>
                          <td>{product.last_active}</td>
                          <td className="profile_access_data_role">
                            <div>
                              {renderProductAccess(product)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        ) : (<LoadingCircle />)}
      </div>
    </div>
  );
};

export default ProfileContent;
