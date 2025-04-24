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
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import moment from "moment";
import {getCompanyIfricId} from "@/utility/asset";
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";
import { fetchProductAsssets } from "@/redux/productAssets/productAssetsSlice";
import { fetchAssetById, postModelObject, cloneAsset } from "@/utility/asset-overview";
import LoadingCircle from "@/components/loader/dialog-loader";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { cloneModelObject } from "@/utility/asset-series";
import { fetchDrafts } from "@/redux/draft/assetDraftByCompanyIfricId";
import { fetchModelDrafts } from "@/redux/draft/modelDraftByCompanyIfricId";
import { useRouter } from "next/router";
import { getAccessGroup } from "@/utility/indexed-db";
interface cloneDialogProps{
  cloneDialog: boolean,
  setCloneDialog: React.Dispatch<React.SetStateAction<boolean>> ,
  selectedProduct: Asset,
  cloneSeries ?: string,
  setTableLoading? : React.Dispatch<React.SetStateAction<boolean>>,
  isAssetClone?:Boolean,
  modelClone?:Boolean,
  isAssetDraftClone?:Boolean,
  isModelDraftClone?:Boolean,
}

export interface SelectedProduct {
  type: string;
  company_ifric_id: string;
  properties: Record<string, any>;
}

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

const CloneDialog: React.FC<cloneDialogProps> = ({
  cloneDialog,
  setCloneDialog,
  selectedProduct,
  cloneSeries,
  setTableLoading,
  isAssetClone,
  modelClone,
  isAssetDraftClone,
  isModelDraftClone,
}) => {
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const seriesData = useSelector(selectAssetSeries);
  const [machineSerialNumber, setMachineSerialNumber] = useState("");
  const [productName, setProductName] = useState("");
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const [draftName, setDraftName] = useState("");

  const handleCloneSaveClick = async () => {
    try {
      setIsLoading(true);
      if (isAssetClone && selectedProduct.asset_serial_number && selectedProduct.asset_serial_number.length > 0) {
        if(selectedProduct.asset_serial_number.length == 0) {
          showToast(toast, "warn", "Warning", "please add machine serial number");
        }
        
        const response = await cloneAsset(selectedProduct.id, selectedProduct.asset_serial_number);
        if (response?.data.success) {
          setIsLoading(false);
          showToast(toast, "success", "Added Successfully", "new asset added successfully");
          setTableLoading?.(true)
          if(cloneSeries ==="Asset Series" && setTableLoading){
            setTableLoading(true);
            await dispatch(fetchProductAsssets())
            
            setTableLoading(false);
          }else{
            // update redux data after clone
            selectedProduct.asset_cert_valid = false;
            selectedProduct.id = response.data.id;
            selectedProduct.creation_date = moment().format("DD.MM.YYYY HH:mm:ss");
            const updatedData = [...assetData, selectedProduct];
            dispatch(updateAssetData(updatedData));

            // update asset series product count on successfull asset creation
            if(seriesData.length) {
              const updatedSeriesData = seriesData.map((value) => {
                if(value.product_name === selectedProduct.product_name) {
                  return {
                    ...value,
                    total_assets: Number(value.total_assets) + 1
                  };
                }
                return value;
              });
              dispatch(updateAssetSeries(updatedSeriesData));
            }
          }
          setTimeout(() => {
            setCloneDialog(false);
          },2000);
        } else {
          showToast(toast, "warn", "Warning", response?.data.message);
        }
      } else if (isAssetDraftClone) {
          if (!selectedProduct.type) {
            showToast(toast, "error", "Error", "Draft type is missing");
            return;
          }
          const newDraftName = draftName || `${selectedProduct.draft_name} (Copy)`;
          try {
            const companyIfricId = await getCompanyIfricId();
            const newDraftData = {
              draft_type: "asset",
              type: selectedProduct.type,
              draft_name: newDraftName,
              company_ifric_id: companyIfricId,
              properties: { 
                ...selectedProduct.properties,
                product_name: newDraftName
              }
            };
          if (newDraftData.properties.draft_name) {
            delete newDraftData.properties.draft_name;
          }
            const response = await axios.post(`${BACKEND_API_URL}/asset-draft`, newDraftData);
            if (response.data) {
              showToast(toast, "success", "Success", "Draft cloned successfully");
              dispatch(fetchDrafts({ toast }));
              setTimeout(() => {
                setCloneDialog(false);
              }, 2000);
            }
          } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
              showToast(toast, "error", "Error", error.response.data.message || "Failed to clone draft");
            } else {
              showToast(toast, "error", "Error", "Failed to clone draft");
            }
          }
        } 
        else if (isModelDraftClone) {
          // Clone a model draft
          
          if (!selectedProduct.type) {
            showToast(toast, "error", "Error", "Draft type is missing");
            return;
          }
          const newDraftName = draftName || `${selectedProduct.draft_name} (Copy)`;
          try {
            const companyIfricId = await getCompanyIfricId();
            const newDraftData = {
              draft_type: "model",
              type: selectedProduct.type,
              draft_name: newDraftName,
              company_ifric_id: companyIfricId,
              properties: { 
                ...selectedProduct.properties,
                product_name: newDraftName
              }
            };
            if (newDraftData.properties.draft_name) {
              delete newDraftData.properties.draft_name;
            }
            const response = await axios.post(`${BACKEND_API_URL}/model-draft`, newDraftData);
            if (response.data) {
              showToast(toast, "success", "Success", "Model draft cloned successfully");
              dispatch(fetchModelDrafts({ toast }));
              setTimeout(() => {
                setCloneDialog(false);
              }, 2000);
            }
          } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
              showToast(toast, "error", "Error", error.response.data.message || "Failed to clone draft");
            } else {
              showToast(toast, "error", "Error", "Failed to clone draft");
            }
          }
        }
      else if (modelClone ){
        const data = await getAccessGroup();
        const response = await cloneModelObject({
          clone_product_name:selectedProduct.modelObject.product_name,
          new_product_name:selectedProduct.product_name.trim(),
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
        });

        console.log("response here is", response);
        
        
        if (response?.status === 201) {
          showToast(toast, "success", "Success", "model cloned successfully");
          setTimeout(() => {
            setCloneDialog(false);
          },1000);
          await dispatch(fetchModelObjects());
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
          
        } else {
          showToast(toast, "warn", "Warning", response?.data.message);
        }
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

  const handleCloneCancelClick = async () => {
    setCloneDialog(false);
    setMachineSerialNumber("");
    setProductName("");
  };

  const footerContent = (
    <div>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
        <span className="mt-2">{isLoading && <LoadingCircle />}</span>
      <Button
        className="cancel-btn"
        label="Cancel"
        onClick={() => handleCloneCancelClick()}
      />
      <Button
      className="action-btn-save"
      label="Save" onClick={() => handleCloneSaveClick()} autoFocus />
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
        onHide={() => {
          if (!cloneDialog) return;
          setCloneDialog(false);
        }}
        className="clone-dialog"
      >
        {isAssetClone && (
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
        {modelClone && (
          <div>
            <div className="flex align-items-center gap-4 mb-14">
              <label className="clone-label" htmlFor="product name">
                Product Name
              </label>
              <InputText 
                className="m-0 email-input" 
                style={{width:"74%"}}
                onChange={(e) => selectedProduct.product_name = e.target.value}
              />
            </div>
          </div>
        )}
        {(isAssetDraftClone || isModelDraftClone) && (
          <div>
            <div className="flex align-items-center gap-4 mb-14">
              <label className="clone-label" htmlFor="product name">
                Draft Name
              </label>
              <InputText 
                className="m-0 email-input" 
                style={{width:"74%"}}
                onChange={(e) => setDraftName(e.target.value)}
              />
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

export default CloneDialog;
