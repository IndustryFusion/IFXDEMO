import { useTranslation } from "next-i18next";
import "../../styles/section-overview.css";

interface SectionOverviewProps {
  config?: Record<string, string>;
  handleSectionScroll: (sectionName: string) => void;
  nodeSelected: boolean;
  type?: "product" | "model" | "batch"
}

export default function SectionOverview({ config, handleSectionScroll, nodeSelected = false, type= "model" }: SectionOverviewProps) {
  const {t} = useTranslation("asset");
  const defaultSections = type === "model" ? [
    "Basic Information",
    "Model Description",
    "Compliance Information",
    "Operational Information",
    "Ingredients Information",
    "Resource Information",
    "Packaging Information",
    "Instructions Information"
  ] : type === "batch" ?  [
    t("overview:batch_settings"),
    t("overview:product_info"),
    t("overview:model_information")
  ] : [
    t("overview:product_info"),
    t("overview:model_information"),
  ];

    return (
      <div>
        <div className="product_section_overview_title">{t("section_overview.title")}</div>
        {config && nodeSelected && Object.keys(config).length > 0 ? (
          Object.entries(config).map(([name, status], index) => (
            <div
              key={index}
              className={`section_overview_cell ${status === "inComplete" ? "" : status === "view" ? "view" : "active"} ${index === 0 ? "" : nodeSelected ? "" : "blurred"}`}
              onClick={() => {type === "product" && index === 1 ? handleSectionScroll(t("overview:basic_information")) : handleSectionScroll(name.toLowerCase().replace(/\s+/g, '_'))}}
            >
              {type === "product" && index === 1 ? t("overview:model_information") : type === "batch" && index === 2 ? t("overview:model_information") : name}
            </div>
          ))
        ) : (
          defaultSections.map((section, index) => (
            <div
              key={index}
              className={`section_overview_cell ${index === 0 ? "" : nodeSelected ? "" : "blurred"}`}
              onClick={() => handleSectionScroll(section.toLowerCase().replace(/\s+/g, '_'))}
            >
              {section}
            </div>
          ))
        )}
      </div>
    );
  }
  