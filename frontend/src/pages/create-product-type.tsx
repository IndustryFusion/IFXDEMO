import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import "../styles/create-product-type.css"
import FileUploaderLarge from "@/components/form-fields/file-uploader-large";
import { useState } from "react";
import DropdownElement from "@/components/form-fields/dropdown-options";
import InputElement from "@/components/form-fields/input-text";
import FileUploader from "@/components/form-fields/file-uploader";
import SwitchElement from "@/components/form-fields/custom-switch";
import ContextMenuElement from "@/components/form-fields/context-menu";
import FormPanel from "@/components/form-fields/form-panel";
import InfoElement from "@/components/form-fields/info";
import TextLink from "@/components/form-fields/text-link";
import TextArea from "@/components/form-fields/text-area";
import DateElement from "@/components/form-fields/custom-date-picker";
import FileUploaderTagged from "@/components/form-fields/file-uploader-tagged";
import FileUploaderMultiple from "@/components/form-fields/file-uploader-multiple";
import InputSearch from "@/components/form-fields/input-search";
import InputDimension from "@/components/form-fields/input-dimension";
import InputNumberElement from "@/components/form-fields/input-number";
import InputChips from "@/components/form-fields/input-chips";
import MultiSelectElement from "@/components/form-fields/multi-select";
import InputLinkElement from "@/components/form-fields/input-link";
import RecycleCodeElement from "@/components/form-fields/recycle-code";
import { ppid } from "process";
import ButtonPrimary from "@/components/form-fields/ button-primary";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from 'next-i18next';

function CreateProductType() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const [brandLogo, setBrandLogo] = useState<File | null>(null);
    const [value, setValue] = useState<string>('');
    const [ingeredients, SetIngredients] = useState<string[] | undefined>(undefined);
    const [textarea, setTextarea] = useState<string>('');
    const [multiUpload, setMultiUpload] = useState<File[] | null>([])
    const [searchTerm, setSearchTerm] = useState('');
    const [numberValue, setNumberValue] = useState<number>(0);
    const [link, setLink] = useState<string>('');
    const [badges, setBadges] = useState<string[]>([]);
    const [date, setDate] = useState<Date | null>(null);
    const { t } = useTranslation(['button','asset','navigation']);
    const [recycleCodes, setRecycleCodes] = useState<{code: string, weight: number}[]>()
    const [dimensions, setDimensions] = useState<{
        length: number | null;
        width: number | null;
        height: number | null;
      }>({
        length: null,
        width: null,
        height: null
    });
    const options = [
        { label: "Body Lotion", value: "Body Lotion" },
        { label: "Sunscreen", value: "Sunscreen" },
        { label: "Deodrant", value: "Deodrant" },
    ];
    const countries = [
        { name: 'United States' },
        { name: 'India' },
        { name: 'Australia' },
        { name: 'Germany' },
        { name: 'Canada' },
        { name: 'Brazil' },
        { name: 'United Kingdom' }
    ];

    const multiSelectOptions =[
        { label: 'Vegan', value: 'Vegan' },
        { label: 'Leaping Bunny', value: 'Leaping Bunny' },
        { label: 'EgoCert', value: 'EgoCert' },
        { label: 'Demeter', value: 'Demeter' },
        { label: 'Bioland', value: 'Bioland' },
        { label: 'EU Bio', value: 'EU Bio' }
    ];

    const recycleCodeOptions=["5PP", "21PAP", "70GL"]

    const handleDimensionChange = (updatedDimensions: { length: number | null; width: number | null; height: number | null }) => {
        setDimensions(updatedDimensions);
      };
    const handleSubmit = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        const formData = {
            "badges": badges,
            "selectedFile": selectedFile,
        }
        console.log("formData", formData)
    }
    const firstPanelContent = () => {
        return (
            <div className="panel_content">
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:product_category")}</label>
                        <InfoElement position="top" content="This is some text content." />
                    </div>
                    <DropdownElement options={options} id="custom-dropdown" value={selectedValue} onChange={(e) => setSelectedValue(e)} placeholder="Select a value" />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:product_type_name")}</label>
                        <InfoElement position="top" content="This is some text content." />
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." showTranslation name="Product Name"/>
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:sku")}</label>
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="SKU"/>
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:gtin")}</label>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                        <div style={{ flexGrow: "1" }}>
                            <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="GTIN"/>
                        </div>
                        <div style={{ minWidth: "115px" }}>
                            <TextLink href="#" text="How to get a GTIN?" /></div>
                    </div>
                </div>
            </div>
        )
    }

    const secondPanelContent = () => {
        return (
            <>
                <div className="panel_content">
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:model_description")}</label>
                        </div>
                        <TextArea id="text-area" value={textarea} placeholder="Enter product description" onChange={(e) => setTextarea(e)} name="Model Description" showTranslation/>
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:model_short_des")}</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="Short Description" showTranslation/>
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:brand_name")}</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="Brand Name" showTranslation/>
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:brand_logo")}</label>
                        </div>
                        <FileUploader onFileSelect={setBrandLogo} accept="image/*" />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:brand_owner")}</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="Brand Owner"/>
                    </div>
                </div>
                <div className="panel_content">
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:country_manufacture")}</label>
                        </div>
                        <InputSearch
                id="country-search"
                value={searchTerm}
                placeholder="Search for a country..."
                options={countries}
                onChange={setSearchTerm}
            />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:cpnp_registration")}</label>
                        </div>
                        <DateElement placeholder="Choose a date" id="date_picker" value={date} onChange={(e) => setDate(e)} minDate={new Date} maxDate={new Date(new Date().setMonth(new Date().getMonth() + 1))}/>
                    </div>
                </div>
            </>
        )
    }

    const thirdPanelContent = () => {
        return (
            <div className="panel_content">
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:dimension")} (W x H x D)</label>
                    </div>
                    <InputDimension dimensions={dimensions} onChange={handleDimensionChange}  />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:net_content")}</label>
                    </div>
                    <InputNumberElement id="input" value={numberValue} onChange={(e) => setNumberValue(e)} placeholder="Start typing..." suffix=" ml"/>
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:net_wgt")}</label>
                    </div>
                    <InputNumberElement id="input" value={numberValue} onChange={(e) => setNumberValue(e)} placeholder="Start typing..." suffix=" kg"/>
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:overall_wgt")}</label>
                    </div>
                    <InputNumberElement id="input" value={numberValue} onChange={(e) => setNumberValue(e)} placeholder="Start typing..." suffix=" kg"/>
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">{t("asset:recycling_package")}</label>
                    </div>
                    <RecycleCodeElement initialCodes={recycleCodes} recycleCodeOptions={recycleCodeOptions} onChange={(e)=> setRecycleCodes(e)} />
                </div>
            </div>)
    }
    const fourthPanelContent = () => {
        return (<div className="panel_content">
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:ingredients")}</label>
                </div>
                <InputChips value={ingeredients} onChange={(e) => SetIngredients(e)} placeholder="Add Items" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:contained_alg")}</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="Contained Allergens"/>
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:subtances")}</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="AVHC Substances"/>
            </div>
        </div>)
    }
    const fifthPanelContent = () => {
        return (<div className="panel_content"><div className="form_group_cell">
            <div className="form_cell_label">
                <label htmlFor="link">{t("asset:limk")}</label>
                <InfoElement position="top" content="Some text here" />
            </div>
            <InputLinkElement id="link" value={link} onChange={(e=> setLink(e))} placeholder="Enter product link" />
        </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:PID")}</label>
                    <InfoElement position="top" content="Some text here" />
                </div>
                <FileUploaderMultiple onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:add_files")}</label>
                    <InfoElement position="top" content="Some text here" />
                </div>
                <FileUploaderTagged onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:certifications")}</label>
                </div>
                <FileUploaderMultiple onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:badges")}</label>
                </div>
                <MultiSelectElement value={badges} options={multiSelectOptions} onChange={(e)=>setBadges(e)} placeholder="Add Items" />
            </div>
        </div>)
    }

    const sixthPanelContent = () => {
        return (<div className="panel_content">
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:best_use_before")}</label>
                </div>
                <DateElement placeholder="Choose a date" id="date_picker" value={date} onChange={(e) => setDate(e)} minDate={new Date} maxDate={new Date(new Date().setMonth(new Date().getMonth() + 1))}/>
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:warning_msg")}</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="Warning Message" showTranslation/>
            </div>
            <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">{t("asset:user_manual")}</label>
                            <InfoElement position="top" content="Some text here" />
                        </div>
                        <FileUploader onFileSelect={setBrandLogo} accept="application/pdf" />
                    </div>
                    <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:user_instruction")}</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." name="User Instructions" showTranslation/>
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">{t("asset:instructions")}</label>
                    <InfoElement position="top" content="Some text here" />
                </div>
                <FileUploaderTagged onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
        </div>)
    }
    return (
        <>
            <div className="flex">
                <Sidebar />
                <div className="main_content_wrapper">
                    <div className="nav">
                        <Navbar navHeader="Create Product Type" />
                    </div>
                    <div className="create_product_type_content">
                    <form className="create_product_type_container">
                        <div className="file_uploader_wrapper">
                            <FileUploaderLarge onFileSelect={setSelectedFile} />
                        </div>
                        <div className="main_form_wrapper">
                            <FormPanel panelTitle="Basic Information" panelContent={firstPanelContent()} collapsed={false} />
                            <FormPanel panelTitle="Model Description" panelContent={secondPanelContent()} collapsed />
                            <FormPanel panelTitle="Dimensions & Packaging" collapsed panelContent={thirdPanelContent()} />
                            <FormPanel panelTitle="Ingredients" collapsed panelContent={fourthPanelContent()} />
                            <FormPanel panelTitle="Resources" collapsed panelContent={fifthPanelContent()} />
                            <FormPanel panelTitle="Instruction & Care" collapsed panelContent={sixthPanelContent()} />
                        </div>
                        <div className="product_actions_wrapper">
                            <div className="product_switch_group">
                                <SwitchElement />
                                <div>{t("asset:draft")}</div>
                            </div>
                            <ContextMenuElement />
                        </div>
                    </form>
                    </div>
                    <div className="form_action_button_group">
                    <ButtonPrimary value="Close" onClick={handleSubmit} iconUrl="/button_icons/close_icon.svg" backgroundColor="#E6E6E6" textColor="#2b2b2b"/>
                        <ButtonPrimary value="Submit" onClick={handleSubmit} iconUrl="/button_icons/save_icon.svg"/>
                    </div>
                </div>
            </div>
        </>
    )
}
export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "button",
        "placeholder",
        "asset",
        "navigation",
        "settings",
        "series",
        "overview",
        "product-model","ui-guide-custom-tooltip"
      ])),
    },
  };
}

export default CreateProductType;