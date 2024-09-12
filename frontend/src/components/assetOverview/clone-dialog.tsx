import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import "../../styles/add-user.css";
import "../../styles/asset-overview.css";
import { Button } from "primereact/button";
import React, { useState, useRef } from "react";
import axios from "axios";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { Asset } from "@/interfaces/assetTypes";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import moment from "moment";
import {getCompanyIfricId} from "@/utility/asset";
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";

interface cloneDialogProps{
  cloneDialog: boolean,
  setCloneDialog: React.Dispatch<React.SetStateAction<boolean>> ,
  activeTab:string,
  selectedProduct: Asset,
}

interface SelectedProduct {
  type: string;
  company_ifric_id: string;
  properties: Record<string, any>;
}

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

const CloneDialog: React.FC<cloneDialogProps> = ({
  cloneDialog,
  setCloneDialog,
  activeTab,
  selectedProduct
}) => {
  const [machineSerialNumber, setMachineSerialNumber] = useState("");
  const [productName, setProductName] = useState("");
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch<AppDispatch>();

  const handleCloneSaveClick = async () => {
    try {
      if (activeTab === "Assets" && selectedProduct.asset_serial_number && selectedProduct.asset_serial_number.length > 0) {
        if(selectedProduct.asset_serial_number.length == 0) {
          showToast(toast, "warn", "Warning", "please add machine serial number");
        }
        const obj: SelectedProduct = {
          type: '',
          properties: {},
          company_ifric_id: ''
        };
        Object.entries(selectedProduct).forEach(([key, value]) => {
          if(key == 'type') {
            obj.type = value;
          } else if(key !== 'id') {
            obj.properties[key] = value;
          }
        })
        obj.properties.creation_date = moment().format("DD.MM.YYYY HH:mm:ss");
        obj.company_ifric_id = await getCompanyIfricId();

        const base64TemplateID = btoa(selectedProduct.type);
        const response = await axios.post(
          BACKEND_API_URL + `/asset/${base64TemplateID}`,
          obj,
          {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            withCredentials: true,
          }
        );
        console.log('response ',response.data);
        if (response.data.success) {
          showToast(toast, "success", "Added Successfully", "new asset added successfully");
          dispatch(fetchAssetsRedux());
          setTimeout(() => {
            setCloneDialog(false);
          },2000);
        } else {
          showToast(toast, "warn", "Warning", response.data.message);
        }
      } else {
        delete selectedProduct._id;
       
        if(selectedProduct.properties) {
          selectedProduct.properties.product_name = selectedProduct.product_name;
        }
        const url = `${BACKEND_API_URL}/model-object`;
        const response = await axios.post(url, selectedProduct, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        if (response.data.success) {
          showToast(toast, "success", "Success", "asset created successfully");
          setTimeout(() => {
            setCloneDialog(false);
          },2000);
      
        } else {
          showToast(toast, "warn", "Warning", response.data.message);
        }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", error);
      }
    }
  };

  const handleCloneCancelClick = async () => {
    setCloneDialog(false);
    setMachineSerialNumber("");
    setProductName("");
  };

  const footerContent = (
    <div>
      <Button
        className="cancel-btn"
        label="Cancel"
        onClick={() => handleCloneCancelClick()}
      />
      <Button
      className="action-btn-save"
      label="Save" onClick={() => handleCloneSaveClick()} autoFocus />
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
        onHide={() => {
          if (!cloneDialog) return;
          setCloneDialog(false);
        }}
        className="clone-dialog"
      >
        {activeTab === "Assets" && (
          <div>
            <div className="flex  align-items-center gap-4 mb-14">
              <label className="clone-label" htmlFor="asset">
                Asset
              </label>
              <InputText className="m-0 email-input"
                placeholder="Machine Serial Number"
                onChange={(e) => selectedProduct.asset_serial_number = e.target.value}
              />
            </div>          
          </div>
        )}
      </Dialog>
    </>
  );
};

export default CloneDialog;
