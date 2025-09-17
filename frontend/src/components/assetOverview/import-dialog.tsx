import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction, useMemo, useState } from "react";
import "../../styles/asset-overview.css";
import "@/styles/asset-overview/overview-header.css";
import LoadingCircle from "@/components/loader/dialog-loader";
import { useTranslation } from "next-i18next";
import ExpandableSerialNumbers from "./expand-asset-serial-number-dialog";
import { ProgressBar } from 'primereact/progressbar';

interface ImportDialogProps {
    selectedModels?: Record<string,any>[];
    importDialog: boolean;
    setImportDialog: Dispatch<SetStateAction<boolean>>;
    handleImportAsset: () => {},
    startProgress: boolean,
    productCount: number,
    processedCount: number
    isImportClicked: boolean
}
 
const ImportDialog: React.FC<ImportDialogProps> = ({ 
    importDialog,
    setImportDialog,
    selectedModels = [],
    handleImportAsset,
    startProgress,
    productCount,
    processedCount,
    isImportClicked
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const { t } = useTranslation(["overview"]);
    const ModelCount = useMemo(() => {
        if (selectedModels && selectedModels.length > 0) {
            return selectedModels.length;
        }
        return 0;
    }, [selectedModels]);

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
            <Button
                className="cancel-btn"
                label={t("overview:cancel")}
                onClick={() => setImportDialog(false)}
            />
            <Button
              className="action-btn-save"
              label={t("overview:ok")} 
              onClick={() => handleSaveClick()} 
              autoFocus 
            />
          </span>
        </div>
    );

    return (
        <>
            <Dialog
                className="clone-dialog"
                style={{ width: "30vw" }}
                footer={footerContent}
                visible={importDialog}
                onHide={() => setImportDialog(false)}
                header={t("overview:confirm_import")}
            >
               <div>
                    {
                        isImportClicked ?
                            <LoadingCircle />
                        :

                        <div className="flex flex-column gap-2">
                            <div className="clone-label">
                                <strong> 
                                    {ModelCount} Models and their products will be imported 
                                </strong>
                            </div>
                            <ExpandableSerialNumbers products={selectedModels} activeTab="Active"/>
                            <div
                                className="import-progress-bar"
                                style={{ display: startProgress ? "block" : "none" }}
                            >
                                <ProgressBar
                                value={productCount > 0 ? (processedCount / productCount) * 100 : 0}
                                displayValueTemplate={() => `${processedCount}/${productCount}`}
                                />
                            </div>
                        </div>
                    }
                </div>
            </Dialog>
        </>
    );
};
 
export default ImportDialog;
