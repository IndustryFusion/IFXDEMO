import React, { useState, useRef } from "react";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import axios from "axios";
import "../../styles/add-user.css";
import "../../styles/asset-overview.css";
import { showToast } from "@/utility/toast";
import { Asset } from "@/interfaces/assetTypes";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getAccessGroup } from "@/utility/indexed-db";
import { cloneModelObject } from "@/utility/asset-series";
import { fetchAssetSeriesAsync } from "@/redux/asset-series/assetSeriesSlice";
import LoadingCircle from "@/components/loader/dialog-loader";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";

interface CloneDialogProps {
  cloneDialog: boolean;
  setCloneDialog: React.Dispatch<React.SetStateAction<boolean>>;
  activeTab: string;
  selectedProduct: Asset;
  cloneSeries?: string;
}

export interface SelectedProduct {
  type: string;
  company_ifric_id: string;
  properties: Record<string, any>;
}

const CloneDialogAssetSeries: React.FC<CloneDialogProps> = ({
  cloneDialog,
  setCloneDialog,
  activeTab,
  selectedProduct,
}) => {

  const [productName, setProductName] = useState("");
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(false);
  const seriesData = useSelector(selectAssetSeries);

  const handleCloneSaveClick = async () => {
    try {
      setIsLoading(true);
      const clone_product_name = selectedProduct.product_name;

      if (!productName.trim()) {
        showToast(toast, "warn", "Warning", "Please provide a new product name");
        return;
      }
      const new_product_name = productName.trim();

      const data = await getAccessGroup();

      const response = await cloneModelObject({
        clone_product_name,
        new_product_name,
        company_ifric_id: data.company_ifric_id,
        user_email: data.user_email,
      });
      
      if (response?.status === 201) {
        // update redux data after clone
        const updatedData = [
          {
            "modelObject": {
              "_id": response.modelObject._id,
              "type": response.modelObject.type,
              "product_name": response.modelObject.product_name,
              "company_id": response.modelObject.company_id,
              "properties": response.modelObject.properties
            },
            "product_name": response.modelObject.product_name,
            "asset_manufacturer_name": response.modelObject.properties.asset_manufacturer_name ? response.modelObject.properties.asset_manufacturer_name : '',
            "product_image": response.modelObject.properties.product_image ? response.modelObject.properties.product_image : null,
            "total_assets": 0,
            "total_digital_twin": 0
          },
          ...seriesData
        ]
        dispatch(updateAssetSeries(updatedData));

        setIsLoading(false);
        showToast(toast, "success", "Success", "Model object cloned successfully");
        setTimeout(() => {
          setCloneDialog(false);
        }, 1000);
      } else {
        showToast(
          toast,
          "warn",
          "Warning",
          response?.message || "Cannot clone model object"
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "An unexpected error occurred");
      }
    }
    finally{
      setIsLoading(false);
    }
  };

  const handleCloneCancelClick = () => {
    setCloneDialog(false);
    setProductName("");
  };

  const footerContent = (
    <div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
        <span className="mt-3">{isLoading && <LoadingCircle />}</span>
        <Button className="cancel-btn" label="Cancel" onClick={handleCloneCancelClick} />
        <Button
          className="action-btn-save"
          label="Save"
          onClick={handleCloneSaveClick}
          autoFocus
        />
      </span>
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        header="Clone"
        footer={footerContent}
        visible={cloneDialog}
        style={{ width: "30vw" }}
        onHide={() => setCloneDialog(false)}
        className="clone-dialog"
      >
        {(activeTab === "Models" || activeTab === "Active") && (
          <div>
            <div className="flex align-items-center gap-4 mb-14">
              <label className="clone-label" htmlFor="product-name">
                Product Name
              </label>
              <InputText
                className="m-0 email-input"
                style={{ width: "74%" }}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

export default CloneDialogAssetSeries;
