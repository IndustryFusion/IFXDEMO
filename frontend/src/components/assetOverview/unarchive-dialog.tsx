import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction, useMemo, useState } from "react";
import "../../styles/asset-overview.css";
import LoadingCircle from "@/components/loader/dialog-loader";
import { useTranslation } from "next-i18next";
import ExpandableSerialNumbers from "./expand-asset-serial-number-dialog";

interface Product {
  id?: string;
  _id?: string;
  asset_serial_number?: string;
  product_name?: string;
  properties?: {
    asset_serial_number?: string;
  };
}

interface UnArchiveDialogProps {
    UnArchiveDialog: boolean;
    setArchiveDialog: Dispatch<SetStateAction<boolean>>;
    selectedValue: string;
    handleArchive: any;
    archiveItemName?: string;
    selectedProducts?: Product[];
    isBulkArchive?: boolean;
    activeTab?: string;
}
 
const UnArchiveDialog: React.FC<UnArchiveDialogProps> = ({ 
    UnArchiveDialog, 
    setArchiveDialog, 
    selectedValue, 
    handleArchive, 
    archiveItemName,
    selectedProducts = [],
    isBulkArchive = false,
    activeTab
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const { t } = useTranslation(["overview"]);
    
    const productCount = useMemo(() => {
        if (selectedProducts && selectedProducts.length > 0) {
            return selectedProducts.length;
        }
        return 0;
    }, [selectedProducts]);

    const handleSaveClick = async () => {
        try {
            setIsLoading(true);            
            if(selectedValue.length > 0) {
                await handleArchive(selectedValue);
            } else {
                await handleArchive();
            }
        } catch (error) {
        } finally {
            setIsLoading(false);
            setArchiveDialog(false);
        }
    };

    const footerContent = (
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
            <span className="mt-2">{isLoading && <LoadingCircle />}</span>
            <Button
                className="cancel-btn"
                label={t("overview:cancel")}
                onClick={() => setArchiveDialog(false)}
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
                visible={UnArchiveDialog}
                onHide={() => setArchiveDialog(false)}
                header={t("overview:confirm_unarchive")}
            >
               <div>
                    {isBulkArchive && selectedProducts && selectedProducts.length > 0 ? (
                        <div className="flex flex-column gap-2">
                            <div className="clone-label">
                                {(activeTab === "Assets") ? 
                                <strong> 
                                    {productCount} { t("overview:multiple_products")} 
                                    {t("overview:selected")}, {t("overview:products_will_be_unarchived")}
                                </strong>
                                :
                                <strong> 
                                    {productCount} { t("overview:multiple_batches")} 
                                    {t("overview:selected")}, {t("overview:batches_will_be_unarchived")}
                                </strong>
                                }
                            </div>
                            <ExpandableSerialNumbers products={selectedProducts} activeTab={activeTab}/>
                        </div>
                    ) : (
                        <div className="flex align-items-center gap-4 mb-14">
                            <label className="clone-label" htmlFor="asset">
                                {t("overview:unarchive_main")} <strong>{archiveItemName}</strong>
                            </label>
                        </div>
                    )}
                </div>
            </Dialog>
        </>
    );
};
 
export default UnArchiveDialog;
