
import "@/styles/certificates.css";
import { formatDateTime } from "@/utility/format-date";
import axios from "axios";
import { Tooltip } from "primereact/tooltip";
import { useEffect, useState, useRef } from "react";
import { FiCopy } from "react-icons/fi";
import { getUserDetails, getCompanyDetailsByRecordId } from "@/utility/auth";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import { getAccessGroup } from "@/utility/indexed-db";

const CertificateCard:React.FC<any> =({certificate})=>{
    const [createdUser, setCreatedUser]= useState("");
    const toast = useRef<Toast>(null);

    const checkExpiry = (expiry_on: string ) => {
        const currentDate = new Date(); 
        const expiryDate = new Date(expiry_on); 
        const isNotExpired = expiryDate < currentDate;
        return isNotExpired;
      };
      let expiry_on = checkExpiry(certificate?.expiry_on) ;

     const fetchUserDetails = async() => {
      try {
        const data = await getAccessGroup();
        if(data) {
          const response = await getUserDetails(certificate?.user_id, data.company_ifric_id);
          const [{user_name}]=response?.data;
          setCreatedUser(user_name)
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error", error.response?.data.message);
        } else {
          showToast(toast, "error", "Error", "Failed to fetch User Details");
        }
      }
    }
    
      const handleDownload = async () => {
        let company_ifric_id = "";
        try {
          const response = await getCompanyDetailsByRecordId(certificate?.company_id);
          if(response?.data) {
            company_ifric_id = response.data[0].company_ifric_id;
          }
        } catch (error) {
          if (axios.isAxiosError(error) && error.response) {
            showToast(toast, "error", "Error", error.response?.data.message);
          } else {
            showToast(toast, "error", "Error", "Failed to fetch Company Details");
          }
        }

        // Create a Blob from the certificate data (PEM format)
        const blob = new Blob([certificate.certificate_data], { type: 'application/x-pem-file' });
      
        // Create a download link
        const downloadLink = document.createElement('a');
        downloadLink.href = URL.createObjectURL(blob);
        
        const date = certificate.created_on.includes("T") ? certificate.created_on.split("T")[0] : certificate.created_on;
        // Set the download file name
        downloadLink.download = `${company_ifric_id}-${date}.pem`;
      
        // Trigger the download
        downloadLink.click();
      
        // Clean up the URL object
        URL.revokeObjectURL(downloadLink.href);
      };

      const handleCopy = () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(certificate.certificate_data)
            .then(() => {
            })
            .catch((err) => {
              console.error('Failed to copy: ', err);
            });
        }
      };

     useEffect(()=>{
        fetchUserDetails();
     },[])


    return (
      <>
        <Toast ref={toast} />
        <div className="certificate-card">
          <div className="flex  justify-content-between align-items-center certificate-header">
            <div className="flex gap-1">
              <img
                src="/certificate-img.png"
                alt="profile-image"
                className="profile-picture"
              />
              {/* <div className="certificate_avatar" style={{backgroundColor:"grey"}}>DL</div> */}
              <div className="mt-2">
                <p className="m-0 certificate-name">Certificate Of Company</p>
              </div>
            </div>
            <span
              className={
                expiry_on ? "certificate-inactive" : "certificate-active"
              }
            >
              {expiry_on ? "Inactive" : "Active"}
            </span>
          </div>
          <div className="certificate-content">
            <div className="flex justify-content-between  mt-4">
              <div>
                <p className="certificate-text">Created User</p>
                <p className="certificate-value">{createdUser}</p>
              </div>
            </div>
            <div className="flex justify-content-between mt-1">
              <div>
                <p className="certificate-text">Created on</p>
                <p className="certificate-value">{formatDateTime(certificate?.created_on)}</p>
              </div>
              <div>
                <p className="certificate-text">Expiry On</p>
                <p className="certificate-value">{formatDateTime(certificate?.expiry_on)}</p>
              </div>
            </div>
          </div>
          <div
            className={`flex gap-3 justify-content-around ${
              expiry_on ? "certificate-inactive-footer" : "certificate-footer"
            }`}
          >
            <Tooltip className="certificate_card_tooltip" target=".certificate-btn, .certificate-inactive-btn" />
            <button className={
                expiry_on ? "certificate-inactive-btn" : "certificate-btn"
              }
              data-pr-tooltip="Copy certificate data"
              data-pr-position="bottom" 
              onClick={() => handleCopy()}
              >
              <FiCopy /> Copy{" "}
            </button>
            <button className={
                expiry_on ? "certificate-inactive-btn" : "certificate-btn"
              }
              data-pr-tooltip="Download certificate data"
              data-pr-position="bottom"
              onClick={() => handleDownload()}
              >
              {" "}
              <i
                
                className={`pi pi-download ${
                    expiry_on ? "download-inactive" : "download-active"
                  }`}
                
              />
              Download
            </button>
          </div>
        </div>
      </>
    );
}

export default CertificateCard;