import { BreadCrumb } from "primereact/breadcrumb";
import { InputText } from "primereact/inputtext";
import "@/styles/certificates.css";
import { Calendar } from "primereact/calendar";
import { useEffect, useState, useRef } from "react";
import CertificateCard from "./certificate-card";
import moment from "moment";
import { FaRegCalendar } from "react-icons/fa";
import axios from "axios";
import { getAccessGroup } from "@/utility/indexed-db";
import { Message } from "primereact/message";
import { fetchCompanyCertificates, generateCompanyCertificate } from "@/utility/certificates";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;
const BACKEND_REGISTRY_API_URL =
  process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

export default function Certificates() {
  const [date, setDate] = useState(
    moment("11.09.2024 19:06", "DD.MM.YYYY HH:mm")
  );
  const [activeCard, setActiveCard] = useState(true);
  const [accessGroupDBData, setAccessGroupDBData] = useState({});
  const [certificateData, setCertificateData] = useState([]);
  const [generateCertificateData, setGenerateCertificateData] = useState({
    company_ifric_id: "",
    expiry: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
    user_email: "",
  });
  const [messageInfo, setMessageInfo] = useState<{
    severity: "success" | "error" | "warn" | undefined;
    text: string;
  }>({ severity: undefined, text: "" });
  const toast = useRef<Toast>(null);

  const handleDateChange = (e: { value: Date | Date[] }) => {
    const selectedDate = e.value as Date;
    setDate(selectedDate);
    const formattedDate = moment(selectedDate)
      .utc()
      .format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
    setGenerateCertificateData((prev) => ({
      ...prev,
      expiry: formattedDate,
    }));
  };

  const fetchCertificate = async (companyId: string) => {
    try {
      const response = await fetchCompanyCertificates(companyId);
      setCertificateData(response?.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch certificate");
      }
    }
  };
  const fetchAccessGroup = async () => {
    try {
      const data = await getAccessGroup();
      setAccessGroupDBData(data);
      setGenerateCertificateData((prev) => ({
        ...prev,
        company_ifric_id: data?.company_ifric_id,
        user_email: data?.user_email,
      }));

      return data?.company_ifric_id; // Return the company_ifric_id
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch access group");
      }
    }
  };
  const fetchData = async () => {
    try {
      const companyId = await fetchAccessGroup();
      if (companyId) {
        await fetchCertificate(companyId);
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Access Group");
      }
    }
  };
  const showMessage = (severity: "success" | "error" | "warn", text: string) => {
    setMessageInfo({ severity, text });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const sortedCertificates = [...certificateData].sort((a, b) => {
    // Convert expiry_on to Date objects
    const dateA = new Date(a.expiry_on);
    const dateB = new Date(b.expiry_on);
    return dateB - dateA;
  });

  const handleGenerateCertificate = async () => {
    try {
      const response = await generateCompanyCertificate(generateCertificateData);
      if (response?.data.status === 201) {
        showMessage("success", response.data.message)
        fetchData();

      } else if (response?.data.status === 400) {
        showMessage("warn", response.data.message)
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to generate Company Certificate");
      }
    }
  };

  return (
    <div className="settings_tab_content">
      <div className="pt-4  certificate-container settings-page">
        {messageInfo.text && (
          <Message
            severity={messageInfo.severity}
            text={messageInfo.text}
            className="certificate-msg"
          />
        )}
        <div className="">
          <div className="flex align-items-end flex-wrap" style={{ columnGap: '2rem', rowGap: '1rem' }}>
            <div className="flex flex-column certificate-input-container">
              <label className="certificate-label-text" htmlFor="companyID">
                Company ID
              </label>
              <InputText
                className="certificate-input mt-1"
                id="companyID"
                name="companyID"
                value={generateCertificateData?.company_ifric_id}
                readOnly
              />
            </div>
            {/* <div className="flex flex-column certificate-input-container flex-grow-1">
              <label className="certificate-label-text" htmlFor="companyID">
                Expiry Date
              </label>
              <div style={{ position: "relative", marginTop: '-1px' }}>
                <FaRegCalendar className="mr-1 calendar-icon" style={{ top: '17px', left: '9px', color: '#6c757d' }} />
                <Calendar
                  className="w-full"
                  id="calendar-24h"
                  value={date}
                  placeholder="09/2/2024 4:57"
                  onChange={handleDateChange}
                  showTime
                  hourFormat="24"
                />
              </div>
            </div> */}
            {/* <div className="settings_generate_cert_btn_wrapper">
              <button
                className="generate-cert-btn-setting black_button_hover"
                onClick={handleGenerateCertificate}
              >
                Generate Certificates
              </button>
            </div> */}
          </div>
        </div>
        <div>
          <h2>Certificates</h2>
          <div className="certificate-card-container">
            {sortedCertificates.map((certificate:{_id:string}) => {
              return <CertificateCard certificate={certificate} key ={certificate._id}/>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
