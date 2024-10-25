import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import "../styles/create-product-type.css"
import FileUploaderLarge from "@/components/form-fields/file-uploader-large";
import { useState } from "react";
import DropdownElement from "@/components/form-fields/dropdown-options";
import InputElement from "@/components/form-fields/input-text";
import FileUploader from "@/components/form-fields/file-uploader";
import MultiSelect from "@/components/form-fields/multi-select";
import SwitchElement from "@/components/form-fields/custom-switch";
import ContextMenuElement from "@/components/form-fields/context-menu";
import FormPanel from "@/components/form-fields/form-panel";
import InfoElement from "@/components/form-fields/info";
import TextLink from "@/components/form-fields/text-link";
import TextArea from "@/components/form-fields/text-area";
import DateElement from "@/components/form-fields/custom-date-picker";
import FileUploaderTagged from "@/components/form-fields/file-uploader-tagged";
import FileUploaderMultiple from "@/components/form-fields/file-uploader-multiple";

function createProductType() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const [brandLogo, setBrandLogo] = useState<File | null>(null);
    const [value, setValue] = useState<string>('');
    const [ingeredients, SetIngredients] = useState<string[] | undefined>(undefined);
    const [textarea, setTextarea] = useState<string>('');
    const [multiUpload, setMultiUpload] = useState<File[] | null>([])
    const options = [
        { label: "Body Lotion", value: "Body Lotion" },
        { label: "Sunscreen", value: "Sunscreen" },
        { label: "Deodrant", value: "Deodrant" },
    ];
    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
    }
    const firstPanelContent = () => {
        return (
            <div className="panel_content">
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">Product Category</label>
                        <InfoElement position="top" content="This is some text content." />
                    </div>
                    <DropdownElement options={options} id="custom-dropdown" value={selectedValue} onChange={(e) => setSelectedValue(e)} placeholder="Select a value" />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">Product Type Name</label>
                        <InfoElement position="top" content="This is some text content." />
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">SKU</label>
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">GTIN</label>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                        <div style={{ flexGrow: "1" }}>
                            <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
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
                            <label htmlFor="">Model Description</label>
                        </div>
                        <TextArea id="text-area" value={textarea} placeholder="Enter product description" onChange={(e) => setTextarea(e)} />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">Model Short Description</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">Brand Name</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">Brand Logo</label>
                        </div>
                        <FileUploader onFileSelect={setBrandLogo} accept="image/*" />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">Brand Owner</label>
                        </div>
                        <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                    </div>
                </div>
                <div className="panel_content">
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">Country of Manufacturing</label>
                        </div>
                        <TextArea id="text-area" value={textarea} placeholder="Enter product description" onChange={(e) => setTextarea(e)} />
                    </div>
                    <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">CPNP Registration Date</label>
                        </div>
                        <DateElement />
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
                        <label htmlFor="">Dimensions (W x H x D)</label>
                    </div>
                    <DropdownElement options={options} id="custom-dropdown" value={selectedValue} onChange={(e) => setSelectedValue(e)} placeholder="Select a value" />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">Net. Content</label>
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">Net. Weight</label>
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                </div>
                <div className="form_group_cell">
                    <div className="form_cell_label">
                        <label htmlFor="">Overall Weight</label>
                    </div>
                    <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
                </div>
            </div>)
    }
    const fourthPanelContent = () => {
        return (<div className="panel_content">
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">INCI Ingredients</label>
                </div>
                <MultiSelect value={ingeredients} onChange={(e) => SetIngredients(e)} placeholder="Add Items" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Contained Alergens</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">SVHC Substances</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
            </div>
        </div>)
    }
    const fifthPanelContent = () => {
        return (<div className="panel_content"><div className="form_group_cell">
            <div className="form_cell_label">
                <label htmlFor="">Links</label>
                <InfoElement position="top" content="Some text here" />
            </div>
            <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
        </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Product Information File (PID)</label>
                    <InfoElement position="top" content="Some text here" />
                </div>
                <FileUploaderMultiple onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Additional Files</label>
                    <InfoElement position="top" content="Some text here" />
                </div>
                <FileUploaderTagged onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Certifications</label>
                </div>
                <FileUploaderMultiple onFileSelect={setMultiUpload} accept="application/pdf" />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Badges</label>
                </div>
                <MultiSelect value={ingeredients} onChange={(e) => SetIngredients(e)} placeholder="Add Items" />
            </div>
        </div>)
    }

    const sixthPanelContent = () => {
        return (<div className="panel_content">
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Best use before (PAO)</label>
                </div>
                <DateElement />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Warning Message</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
            </div>
            <div className="form_group_cell">
                        <div className="form_cell_label">
                            <label htmlFor="">User Manual</label>
                            <InfoElement position="top" content="Some text here" />
                        </div>
                        <FileUploader onFileSelect={setBrandLogo} accept="application/pdf" />
                    </div>
                    <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">User instructions</label>
                </div>
                <InputElement id="input" value={value} onChange={(e) => setValue(e)} placeholder="Start typing..." />
            </div>
            <div className="form_group_cell">
                <div className="form_cell_label">
                    <label htmlFor="">Instructions</label>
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
                    <form className="create_product_type_container" onSubmit={handleSubmit}>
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
                                <div>Draft</div>
                            </div>
                            <ContextMenuElement />
                        </div>
                    </form>

                </div>
            </div>
        </>
    )
}
export default createProductType