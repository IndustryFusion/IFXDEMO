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

interface DeleteDialogProps {
    deleteDialog: boolean;
    setDeleteDialog: Dispatch<SetStateAction<boolean>>;
    selectedValue: string;
    handleDelete: any;
    deleteItemName?: string;
    setTableLoading?: (loading: boolean) => void;
    selectedProducts?: Product[];
    isBulkDelete?: boolean;
    activeTab?: string;
}
 
const DeleteDialog: React.FC<DeleteDialogProps> = ({ 
    deleteDialog, 
    setDeleteDialog, 
    selectedValue, 
    handleDelete, 
    deleteItemName,
    setTableLoading, 
    selectedProducts = [],
    isBulkDelete = false,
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
            setTableLoading?.(true);
            
            if(selectedValue.length > 0) {
                await handleDelete(selectedValue);
            } else {
                await handleDelete();
            }
            setIsLoading(false);
            setTableLoading?.(false);
            setDeleteDialog(false);
       
        } catch (error) {
            setIsLoading(false);
            setTableLoading?.(false);
            setDeleteDialog(false);
        }
    };

    const footerContent = (
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
            <span className="mt-2">{isLoading && <LoadingCircle />}</span>
            <Button
                className="cancel-btn"
                label={t("overview:cancel")}
                onClick={() => setDeleteDialog(false)}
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
                visible={deleteDialog}
                onHide={() => setDeleteDialog(false)}
                header={t("overview:confirm_delete")}
            >
               <div>
                    {isBulkDelete && selectedProducts && selectedProducts.length > 0 ? (
                        <div className="flex flex-column gap-2">
                            <div className="clone-label">
                                {(activeTab === "Assets" || activeTab === "Archive") ? 
                                <strong> 
                                    {productCount} { t("overview:multiple_products")} 
                                    {t("overview:selected")}, {activeTab === "Archive" ? t("overview:products_will_be_deleted_permanent") : t("overview:products_will_be_deleted")}
                                </strong>
                                : (activeTab === "Draft") ?
                                <strong> 
                                    {productCount} { t("overview:multiple_drafts")} 
                                    {t("overview:selected")}, {t("overview:drafts_will_be_deleted")}
                                </strong>
                                :
                                <strong> 
                                    {productCount} { t("overview:multiple_batches")} 
                                    {t("overview:selected")}, {t("overview:batches_will_be_deleted")}
                                </strong>
                                }
                            </div>
                            <ExpandableSerialNumbers products={selectedProducts} activeTab={activeTab}/>
                        </div>
                    ) : (
                        <div className="flex align-items-center gap-4 mb-14">
                            <label className="clone-label" htmlFor="asset">
                                {activeTab === "Archive" ? t("overview:delete_archive") : t("overview:delete_main")} <strong>{deleteItemName}</strong>
                            </label>
                        </div>
                    )}
                </div>
            </Dialog>
        </>
    );
};
 
export default DeleteDialog;
