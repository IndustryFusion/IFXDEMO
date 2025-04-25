import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { useEffect, useState, useRef } from "react";
import "../styles/help-center.css";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import Faq from "@/components/help-center/faq";
import moment from "moment";
import { showToast } from "@/utility/toast";
import { getAccessGroup } from "@/utility/indexed-db";
import { RiDeleteBinLine } from "react-icons/ri";
import { PiCopyBold } from "react-icons/pi";
import { MdOutlineConfirmationNumber } from "react-icons/md";
import { LuShare2 } from "react-icons/lu";
import { IoCalendarClearOutline } from "react-icons/io5";
import { Dropdown } from "primereact/dropdown";
import HelpCenterEditor from "../components/help-center/editor";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import { createHelpCenterTicket } from "@/utility/help-center";
import axios from "axios";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

const HelpCenter = () => {
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<Record<
    string,
    any
  > | null>(null);
  const dueDate = moment().add(48, "hours").format("DD-MMM-YYYY");
  let username = accessgroupIndexDb?.user_name.charAt(0).toUpperCase();
  const [output, setOutput] = useState<string>("");
  const [inputTitle, setInputTitle] = useState<string>("");
  const parentOptions = [
    { label: "IFRIC Dashboard", value: "IFRIC Dashboard" },
    { label: "DPP Creator", value: "DPP Creator" },
  ];
  const priorityOptions = [
    { label: "Normal", value: "Normal" },
    { label: "Moderate", value: "Moderate" },
    { label: "High", value: "High" },
  ];
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const [selectedParent, setSelectedParent] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);

  const handleTicketsClick = () => {
    router.push("/issue-tickets");
  };
  const handleSaveClick = async () => {
    try {
      if (accessgroupIndexDb) {
        if (!(inputTitle.length > 0)) {
          showToast(toast, "warn", "Warning", "Please mention issue title");
          return;
        }
        console.log("typeof output ", typeof output);
        
        const data = {
          company_id: accessgroupIndexDb.company_ifric_id,
          user_email: accessgroupIndexDb.user_email,
          user_name: accessgroupIndexDb.user_name,
          ticket_status: "Not Started",
          summary: inputTitle,
          description: output,
        };

        const response = await createHelpCenterTicket(data);
        console.log("response ", response?.data);
        if (response?.data.success) {
          showToast(toast, "success", "Success", response.data.message);
          setTimeout(() => {
            router.push("/issue-tickets");
          });
        }
      } else {
        showToast(toast, "warn", "Warning", "User data is unavailable");
      }
    } catch (error) {
      console.error("Failed to fetch access group:", error);
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to create issue ticket");
      }
    }
  };

  useEffect(() => {
    if (!accessgroupIndexDb) {
      const fetchAccessGroup = async () => {
        try {
          const data = await getAccessGroup();
          setAccessgroupIndexedDb(data);
        } catch (error) {
          console.error("Failed to fetch access group:", error);
          if (axios.isAxiosError(error)) {
            showToast(toast, "error", "Error", error.response?.data.message);
          } else {
            showToast(toast, "error", "Error", "Failed to fetch access group data");
          }
        }
      };

      fetchAccessGroup();
    }
  }, []);

  return (
    <div className="flex">
      <Toast ref={toast} />
      <Sidebar />
      <div className="main_content_wrapper">
        <div className="navbar_wrapper">
          <Navbar navHeader="Help Center" />
        </div>
        <div className="help-center-content">
          <div className="help_center_header">
            <h2 style={{ margin: "0px", fontSize: "28px", fontWeight: "600" }}>
              Raise an Issue Ticket
            </h2>
            <div className="flex gap-3 align-items-center  ">
              <button
                className="help_center_action_btn"
                onClick={handleTicketsClick}
              >
                <MdOutlineConfirmationNumber className="mr-2" />
                Tickets
              </button>
              <button className="help_center_action_btn">
                <LuShare2 className="mr-2" />
                Copy link
              </button>
              <button className="help_center_action_btn">
                <PiCopyBold className="mr-2" />
                Duplicate
              </button>

              <button className="help_center_action_btn">
                <RiDeleteBinLine className="mr-2" />
                Delete
              </button>
              <button
                className="help_center_action_btn is_save"
                onClick={() => handleSaveClick()}
              >
                Create Ticket
              </button>
            </div>
          </div>
          <div className="help_center_content_grid">
            <div className="issue-form">
              <form action="" className="help_center_form_grid">
                <div className="help-center-input-wrapper">
                  <label htmlFor="issue-title">Issue Title</label>
                  <InputText
                    id="issue-title"
                    className="flex-grow-1"
                    placeholder="Issue Title"
                    value={inputTitle}
                    onChange={(e) => setInputTitle(e.target.value)}
                  />
                </div>
                <div className="help-center-input-wrapper">
                  <label htmlFor="">Issue Type</label>
                  <InputText className="flex-grow-1" placeholder="Bug Fix" />
                </div>
                <div className="help-center-input-wrapper">
                  <label htmlFor="" className="parent-text">
                    Parent
                  </label>
                  <div className="parent-dropdown">
                    <Dropdown
                      appendTo="self"
                      id="parent"
                      name="parent"
                      value={selectedParent}
                      options={parentOptions}
                      onChange={(e) => setSelectedParent(e.value)}
                      placeholder="IFRIC Dashboard"
                    />
                    <img
                      className="dropdown-icon-img"
                      src="/dropdown-icon.svg"
                      alt="dropdown-icon"
                      width="8"
                    />
                  </div>
                </div>
                <div className="help-center-input-wrapper">
                  <label htmlFor="priority" className="parent-text">
                    Priority
                  </label>
                  <div className="parent-dropdown">
                    <Dropdown
                      appendTo="self"
                      id="priority"
                      name="parent"
                      value={selectedPriority}
                      options={priorityOptions}
                      onChange={(e) => setSelectedPriority(e.value)}
                      placeholder="Select Priority"
                    />
                    <img
                      className="dropdown-icon-img"
                      src="/dropdown-icon.svg"
                      alt="dropdown-icon"
                      width="8"
                    />
                  </div>
                </div>
                <div
                  className="flex flex-column gap-2"
                  style={{ gridColumn: "1 / 3" }}
                >
                  <label>Description</label>
                  <HelpCenterEditor setOutput={setOutput} />
                </div>
                {/* <div className="flex align-items-center  help-center-input">
                    <label htmlFor="">Ticket Status</label>
                    <InputText className="flex-grow-1" placeholder="Not Started" />
                  </div> */}
              </form>
            </div>
            <div className="issue-summary">
              <div>
                <div className="flex justify-content-between issue-summary-header">
                  <h2 style={{ margin: "0px", fontWeight: "500" }}>
                    Issue Summary
                  </h2>
                </div>

                <div className="issue-summary-content">
                  <div className="flex gap-5 ">
                    <label>Assignees</label>
                    <div className="flex gap-2">
                      <div className="name-text">A</div>
                      <p>Support Team</p>
                    </div>
                  </div>
                  <div className="flex gap-5">
                    <label>Status</label>
                    <p className="issue-status">Not Started</p>
                  </div>
                  <div className="flex gap-5">
                    <label>Due Date</label>
                    <p className="due-date">
                      <IoCalendarClearOutline className="mr-2" />
                      {dueDate}
                    </p>
                  </div>
                  <div className="flex gap-5">
                    <label>Created by</label>
                    <div className="flex gap-2">
                      <div className="name-text">{username}</div>
                      <p>{accessgroupIndexDb?.user_name}</p>
                    </div>
                  </div>
                  {/* <div className="flex flex-column gap-3">
                    <label>Description</label>
                    <HelpCenterEditor setOutput={setOutput} />
                  </div> */}
                </div>
              </div>
            </div>
          </div>
          <Faq />
        </div>
      </div>
    </div>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "help-center",
        "navigation",
        "settings",
        "ui-guide-custom-tooltip"
      ])),
    },
  };
}

export default HelpCenter;
