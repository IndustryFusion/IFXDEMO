import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction, useMemo, useState } from "react";
import "../../styles/asset-overview.css";
import "@/styles/asset-overview/overview-header.css";
import LoadingCircle from "@/components/loader/dialog-loader";
import { useTranslation } from "next-i18next";
import ExpandableSerialNumbers from "./expand-asset-serial-number-dialog";
import { ProgressBar } from 'primereact/progressbar';
import Image from "next/image";

interface ImportDialogProps {
    selectedModels?: Record<string,any>[];
    importDialog: boolean;
    setImportDialog: Dispatch<SetStateAction<boolean>>;
    handleImportAsset: () => {},
    startProgress: boolean,
    productCount: number,
    processedCount: number,
    isImportClicked: boolean,
    importProductCount: number,
    importResponseData: Record<string,any>
}
 
const ImportDialog: React.FC<ImportDialogProps> = ({ 
    importDialog,
    setImportDialog,
    selectedModels = [],
    handleImportAsset,
    startProgress,
    productCount,
    processedCount,
    isImportClicked,
    importProductCount,
    importResponseData
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const { t } = useTranslation(["overview"]);
    const ModelCount = useMemo(() => {
        if (selectedModels && selectedModels.length > 0) {
            return selectedModels.length;
        }
        return 0;
    }, [selectedModels]);
    const [step, setStep] = useState<number>(1);
    const [showLog, setShowLog] = useState<boolean>(false);

    const handleSaveClick = async () => {
        if(selectedModels.length) {
            await handleImportAsset();
        } else {
            setImportDialog(false)
        }
    };

    const footerContent = (
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
            <span className="mt-2">{isLoading && <LoadingCircle />}</span>
                {step === 1 ? (
                    <div className="flex gap-3">
                        <Button
                            className="global-button is-grey"
                            icon={()=>(<Image src="/button_icons/close_icon.svg" width={16} height={16} alt="Cancel" />)}
                            label={t("overview:cancel")}
                            disabled={isImportClicked}
                            onClick={() => setImportDialog(false)}
                        />
                        <Button
                            className="global-button"
                            label={t("overview:start_import")}
                            icon={()=>(<Image src="/button_icons/save_icon.svg" width={16} height={16} alt="Cancel" />)}
                            onClick={() => {handleSaveClick(); setStep(2)}}
                            disabled={isImportClicked || (ModelCount === 0 && productCount === 0)}
                            autoFocus
                        />
                    </div>
                ) : (
                    <div className="flex gap-3">
                        <Button
                            className="global-button is-grey"
                            label={t("overview:view_detailed_log")}
                        onClick={() => setShowLog(true)}
                        disabled={startProgress}
                        />
                        <Button
                            className="global-button"
                            label={t("overview:done")}
                            icon={()=>(<Image src="/button_icons/save_icon.svg" width={16} height={16} alt="Close dialog" />)}
                            onClick={() => {setImportDialog(false); setStep(1); setShowLog(false)}}
                            autoFocus
                            disabled={startProgress}
                        />
                    </div>
                )}
          </span>
        </div>
    );

    return (
        <>
            <Dialog
                className="clone-dialog"
                style={{ width: "100vw", maxWidth: "640px" }}
                footer={footerContent}
                visible={importDialog}
                draggable={false}
                dismissableMask={false}
                closable={false}
                onHide={() => setImportDialog(false)}
                header={t("overview:import_product_data")}
            >
               <div>
                    {
                        isImportClicked ?
                            <LoadingCircle />
                        :
                        <div>
                            {step === 1 ? (
                                <div className="flex flex-column gap-3">
                                    <div>{t("overview:import_prompt_line")} <span className="blue_text_highlight">{ModelCount} {t("overview:import_product_models")}</span> {t("overview:import_and")} <span className="blue_text_highlight">{importProductCount} {t("overview:products")}</span> {t("overview:import_from")}
                                    </div>
                                    <div className="flex align-items-stretch gap-4">
                                        <div className="import_fp_badge flex align-items-center">
                                            <Image src="/fp_circular_logo.svg" width={48} height={48} alt="fp_logo" draggable={false}/>
                                            <div className="flex align-items-center">
                                                <Image src="/import_model_icon.svg" draggable={false} width={24} height={24} alt="product model" />
                                                <div>{ModelCount} {t("overview:model")}</div>
                                            </div>
                                        </div>
                                        <Image style={{alignSelf: "center"}} src="/import_grey_arrow.svg" width={24} height={24} alt="arrow right" draggable={false} />
                                        <div className="import_fp_badge flex align-items-center">
                                            <Image src="/import_ifx_logo.svg" width={215} height={48} alt="fpifx_logo" draggable={false}/>
                                        </div>
                                    </div>
                                    <ExpandableSerialNumbers products={selectedModels} activeTab="Active"/>
                                    <div>{t("overview:import_description")}</div>
                                </div>
                            ) : (
                                <div className="flex flex-column gap-2">
                                    <div className="import_dialog_heading">{!startProgress ? "Import Finished" : "Importing..."}</div>
                            <div
                                className="import-progress-bar"
                                style={{ display: startProgress ? "block" : "none" }}
                            >
                                <div className="import_progressbar_track">
                                    <ProgressBar className="import_progressbar"
                                    value={productCount > 0 ? (processedCount / productCount) * 100 : 0}
                                    // displayValueTemplate={() => `${processedCount}/${productCount}`}
                                    displayValueTemplate={()=>(null)}
                                    />
                                    <div>{(productCount > 0 ? ((processedCount / productCount) * 100) : 0 ).toFixed(0)}{" "}%</div>
                                </div>

                                <div className="blue_text_highlight text-center mt-2">{t("overview:import_in_progress")}<br></br>{t("overview:import_please_wait")}</div>
                                
                            </div>
                            {!startProgress && (
                                <div className="import_summary_block">
                                    <div className="flex align-items-center gap-4 import_summary_header">
                                        <div><strong>{importResponseData.modelpassedCount}</strong>{" "}{t("overview:model")}</div>
                                        <div><strong>{importResponseData.productPassedCount}</strong>{" "}{t("overview:productCount")}</div>
                                        <div><strong>{(importResponseData.modelFailedCount ?? 0) + (importResponseData.productFailedCount ?? 0)}</strong>{" "}{t("overview:errors")}</div>
                                    </div>
                                    <div className={`import_log_wrapper ${showLog ? "log_active" : ""}`}>
                                        <div>
                                            <div className="flex flex-column gap-2">
                                                <div className="log_details_title"><strong>{importResponseData.modelFailedCount ?? 0}</strong> {t("overview:product_model_errors")}</div>
                                                {
                                                    Object.keys(importResponseData.modelFailedLogs).length > 0 && (
                                                        Object.entries(importResponseData.modelFailedLogs as Record<string, string>).map(([key, value]) => (
                                                            <div key={key} className="log_details_cell flex align-items-center justify-content-between gap-4">
                                                                <div className="log_details_cell flex align-items-center gap-2">
                                                                    <Image src="/industryFusion_icon-removebg-preview.png" draggable={false} width={28} height={28} alt="product model" className="log_details_cell_image" />
                                                                    <div>{key}</div>
                                                                </div>
                                                                <Button
                                                                    style={{cursor: "auto", flexShrink: "0", background: "transparent", padding: "0px", border: "0px", outline: "0px"}}
                                                                    tooltip={value}
                                                                    tooltipOptions={{ position: "bottom" }} 
                                                                    icon={<Image src="/attention_icon_red.svg" draggable={false} width={13} height={13} alt="attention icon"/>}
                                                                /> 
                                                            </div>
                                                        ))
                                                    )
                                                }
                                            </div>
                                            <div className="flex flex-column gap-2">
                                                <div className="log_details_title"><strong>{importResponseData.productFailedCount}</strong>{t("overview:product_errors")}</div>   
                                                {
                                                    Object.keys(importResponseData.productFailedLogs).length > 0 && (
                                                        Object.entries(importResponseData.productFailedLogs as Record<string, Record<string, string>>).map(([productName, productLogs]) => (
                                                            (   
                                                                <div key={productName}>
                                                                    <div className="log_details_title"><strong>{productName}</strong> - {Object.keys(productLogs).length}{("overview:products_failed")}</div>
                                                                    {Object.entries(productLogs).map(([key,value]) => (
                                                                        <div key={key} className="log_details_cell flex align-items-center justify-content-between gap-4">
                                                                            <div className="log_details_cell flex align-items-center gap-2">
                                                                                <Image src="/industryFusion_icon-removebg-preview.png" draggable={false} width={28} height={28} alt="product model" className="log_details_cell_image" />
                                                                                <div>{key}</div>
                                                                            </div>
                                                                            <Button
                                                                                style={{cursor: "auto", flexShrink: "0", background: "transparent", padding: "0px", border: "0px", outline: "0px"}}
                                                                                tooltip={value}
                                                                                tooltipOptions={{ position: "bottom" }} 
                                                                                icon={<Image src="/attention_icon_red.svg" draggable={false} width={13} height={13} alt="attention icon"/>}
                                                                            />
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )
                                                        ))
                                                    )
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-content-center"><Button onClick={() => setShowLog(!showLog)} className="global-button is-link" icon={<Image src="/dropdown-icon-blue.svg" width={16} height={16} alt="Show summary" className={showLog ? "rotate-180" : ""} />} label={showLog ? "Hide details" : "Show Details"}></Button></div>
                                </div>
                            )}
                        </div>
                            )}
                        </div>
                    }
                </div>
            </Dialog>
        </>
    );
};
 
export default ImportDialog;
