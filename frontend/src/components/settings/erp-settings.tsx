import { BreadCrumb } from "primereact/breadcrumb";
import ERPSettingsForm from "../erp-mode/setting-form";
import MappedFieldsTable from "../erp-mode/erp-mapping";
import { useEffect, useState } from "react";
import { getAccessGroup } from "@/utility/indexed-db";
import { getCompanyIfricId } from "@/utility/asset";

const ErpSettings: React.FC<any> =({ setVisible, settingsBreadcrumbs })=>{

  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({});
  const [erpFields, setErpFields] = useState<Record<string, string>>({});
  const [erpName, setErpName] = useState("");
  const [accessGroup, setAccessGroup] = useState<any>(null);
  const home = settingsBreadcrumbs.home;
  const items = settingsBreadcrumbs.items;

  useEffect(() => {
    getAccessGroup((data) => {
      setAccessGroup(data);
    });
  }, []);

  const handleFieldMappingsChange = (
    newFieldMappings: Record<string, string>
  ) => {
    setFieldMappings(newFieldMappings);
  };

  const handleErpFieldsChange = (newErpFields: Record<string, string>) => {
    setErpFields(newErpFields);
  };

  const handleErpNameChange = (newErpName: string) => {
    setErpName(newErpName);
  };

    return(
        <>
         <div className="flex justify-content-between align-items-center profile-navbar">
        <BreadCrumb model={items} home={home} />
        <div>
          <img
            className="close-icon"
            onClick={() => setVisible(false)}
            src="/close-icon.png"
            alt="close-icon"
          />
        </div>
        </div>
        <div className="erp-settings">
          <div className="erp-settings-container">
            <ERPSettingsForm
              companyId={getCompanyIfricId()}
              onErpFieldsChange={handleErpFieldsChange}
              onErpNameChange={handleErpNameChange}
              accessGroup={accessGroup}
            />
            <MappedFieldsTable
              companyId={getCompanyIfricId()}
              erpFields={erpFields}
              onFieldMappingsChange={handleFieldMappingsChange}
              erpName={erpName}
              accessGroup={accessGroup}
            />
          </div>
    </div>
        </>
    )
}
export default ErpSettings;