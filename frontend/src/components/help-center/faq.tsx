import { Panel } from "primereact/panel";
import "../../styles/faqs.css";
import Image from "next/image";

const Faq = () => {
  const faqs = [
    {
      question: "When will my company verification complete?",
      answer:
        "After registration, you are free to use the platform until the company details are verified in the backend. If you need to update anything, we will update you. In case of no reply, we will delete the data after 30 days.",
      iconUrl: "faq/certificate_icon.svg",
    },
    {
      question:
        "How to use QR Code and Passport Viewer after DPP asset creation?",
      answer:
        "After asset creation, the user can customize the QR code for the assets with multiple options in the Pass Creator. The details of the asset can be seen by scanning the QR code, which redirects to the passport viewer page. The passport viewer is a public website accessible by all user worldwide for free.",
      iconUrl: "faq/dpp_qr_icon.svg",
    },
    {
      question: "What is the use of company certifiction?",
      answer:
        "You can request IFRIC certificate for your company form settings. The certificate adds an extra layer of security for all IFRIC products and services. Without certification of the company, the company user will not be able to access products such as IF-X PDT creator, IF-X factory suite and data sharing features with datarooms. Go to Settings - Company to request certificates.",
      iconUrl: "faq/certification_icon.svg",
    },
    {
      question: "How to buy Industryfusion-X products?",
      answer:
        "<strong>Upcoming </strong>- Visit Industryfusion-x.org, login with the IFRIC user credentials, and then buy the listed products. The products are Process Data Twin creator and IF-X factory hardware and software suite with dataroom and industry network access. The applications of IF-X are completely secured by IFRIC UID and Certificates. Users can import DPP assets or create new PDT assets in PDT creator that enables lifecycle, components and real-time features of the asset. This asset can then be used in IF-X factory suite to use features such as integration, data reports, alerts and analytics from real machines, contract based data sharing and other external data applications.",
      iconUrl: "faq/product_icon.svg",
    },
    {
      question: "What is Asset and Asset Series in DPP?",
      answer:
        "Asset series are like value holders for redundant data. For example, asset series stores static data of the asset like names. At the time of asset creation, the user can select either a type template or an asset series. If the template is selected, the user must enter all the data again. If an asset series is selected, some of the static data like name will be auto-populated. Users then will have to just enter dynamic data that is unique to each product, like serial number.",
      iconUrl: "faq/asset_icon.svg",
    },
    {
      question: "How to raise an issue?",
      answer:
        "Click on Help Center from the left navigation bar. Describe the issue in detail and submit. We will fix it as soon as possible and notify you once it is fixed in our patch release.",
      iconUrl: "faq/issue_icon.svg",
    },
    {
      question: "What are the different modes of DPP asset creation?",
      answer:
        "<strong>UI Mode</strong> - On click create asset to use the user interface mode for creating the assets. All fields must be entered manually from the user interface.<br> <strong>File Mode</strong> - On click of import asset, the user can select File Mode, download the Excel template with required fields to be filled by user. Once the user fills the Excel template, it can be used to upload it back that creates the assets automatically.<br> <strong>ERP Mode<strong> - Users can set up the connection with their ERP systems, map the fields to create automated imports by using sync option.<br> <strong>Scanner Mode (Upcoming)</strong> - Users will be able to connect industrial scanners to the application that converts bar codes to QR codes.",
      iconUrl: "faq/modes_icon.svg",
    },
  ];
  return (
    <div className="section_faqs">
      <Panel
        headerTemplate={(options) => {
          const isOpen = !options.collapsed;
          return (
            <div
              className="faq_section_toggle_wrapper"
              onClick={options.onTogglerClick}
            >
              <h2 className="faq_title">Frequently Asked Questions</h2>
              <div
                className={`faq_accordion_icon ${isOpen ? "icon_open" : ""}`}
              >
                <div className="accordion_line_one"></div>
                <div className="accordion_line_two"></div>
              </div>
            </div>
          );
        }}
        toggleable
        collapsed
        className="faq_main_panel_header"
      >
        <div className="faq_header">
          <div>
            <p className="faq_subtext faq_answer_grey">
              Quick answers to questions you may have. Can't find what you're
              looking for?{" "}
              <a
                href="mailto:info.services@ib-systems.org"
                style={{
                  fontWeight: "400",
                  color: "#138AB6",
                  textDecorationColor: "#138AB6",
                }}
              >
                Contact us
              </a>
              .
            </p>
          </div>
        </div>

        <div className="faq_grid">
          {/* Left Column for odd-indexed items */}
          <div className="faq_content">
            {faqs
              .filter((_, index) => index % 2 === 0) // Odd-indexed items (0-based, even numbers)
              .map((faq, index) => (
                <div className="faq_panel_card" key={`odd-${index}`}>
                  <Panel
                    headerTemplate={(options) => {
                      const isOpen = !options.collapsed;
                      return (
                        <div
                          className="faq_panel_header"
                          onClick={options.onTogglerClick}
                        >
                          <Image
                            src={faq.iconUrl}
                            alt="icon"
                            className="panel-icon"
                            width={24}
                            height={24}
                          />
                          <span className="faq_title">{faq.question}</span>
                          <div
                            className={`faq_accordion_icon ${
                              isOpen ? "icon_open" : ""
                            }`}
                          >
                            <div className="accordion_line_one"></div>
                            <div className="accordion_line_two"></div>
                          </div>
                        </div>
                      );
                    }}
                    toggleable
                    collapsed
                  >
                    <p
                      className="faq_answer_grey"
                      dangerouslySetInnerHTML={{ __html: faq.answer }}
                    ></p>
                  </Panel>
                </div>
              ))}
          </div>

          {/* Right Column for even-indexed items */}
          <div className="faq_content">
            {faqs
              .filter((_, index) => index % 2 !== 0) // Even-indexed items (0-based, odd numbers)
              .map((faq, index) => (
                <div className="faq_panel_card" key={`even-${index}`}>
                  <Panel
                    headerTemplate={(options) => {
                      const isOpen = !options.collapsed;
                      return (
                        <div
                          className="faq_panel_header"
                          onClick={options.onTogglerClick}
                        >
                          <Image
                            src={faq.iconUrl}
                            alt="icon"
                            className="panel-icon"
                            width={24}
                            height={24}
                          />
                          <span className="faq_title">{faq.question}</span>
                          <div
                            className={`faq_accordion_icon ${
                              isOpen ? "icon_open" : ""
                            }`}
                          >
                            <div className="accordion_line_one"></div>
                            <div className="accordion_line_two"></div>
                          </div>
                        </div>
                      );
                    }}
                    toggleable
                    collapsed
                  >
                    <p
                      className="faq_answer_grey"
                      dangerouslySetInnerHTML={{ __html: faq.answer }}
                    ></p>
                  </Panel>
                </div>
              ))}
          </div>
        </div>
      </Panel>
    </div>
  );
};

export default Faq;
