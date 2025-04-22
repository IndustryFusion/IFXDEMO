import React, { useEffect, useRef, useState } from "react";
import "../../styles/progressbar.css";
import {
  fetchAssetsByProduct,
  getCompanyIfricId,
  mapBackendDataToAsset,
} from "@/utility/asset";
import { FiCopy, FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoEyeOutline } from "react-icons/io5";
import { useRouter } from "next/router";
import { ContextMenu } from "primereact/contextmenu";
import { Asset } from "@/interfaces/assetTypes";
import CloneDialog from "../assetOverview/clone-dialog";
import axios from "axios";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import DeleteDialog from "../assetOverview/delete-dialog";
import CloneDialogAssetSeries from "./clone-asset-series-dialog";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

const SeriesCard: React.FC<any> = ({
  assetData,
  accessgroupIndexDb,
  activeTab,
  handleDeleteModelObject,
  deleteWarning}) => {
  const { product_name,  asset_manufacturer_name, product_image,total_assets,total_digital_twin } = assetData;
  const [selectedClone, setSelectedClone] = useState<Asset | null>(null);
  const [cloneDialog, setCloneDialog] = useState(false);
  const [assetCardValues, setAssetCardValues] = useState({
    modelAsset: [],
    companyTwinCount: 0,
  });
  const [showContextMenu, setShowContextMenu] = useState(true);
  const cm = useRef(null);
  const router = useRouter();
  const productPassPercent = `${total_assets !== null ? (total_assets / 10000) * 100 : 0}`;
  const digitalTwinPercent = `${
    total_digital_twin !== null && total_digital_twin > 0 ? ((total_digital_twin - 20) / 10000) * 100 : 0
  }`;
  const circumference = 314.16; // 2 * Math.PI * radius 
  const productPassOffset = circumference * (1 - productPassPercent / 100); // Offset for the stroke
  const digitalTwinOffset = total_digital_twin > 0 ? circumference * (1 - digitalTwinPercent / 100) :0;
  const passPercent = Number(productPassPercent).toFixed(2);
  const twinPercent = Number(digitalTwinPercent).toFixed(2);
  const toast = useRef<Toast>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const handleClick = (event: any) => {
    event.preventDefault();
    cm.current.show(event);
  };
  const encodeProductName = encodeURIComponent(assetData?.product_name);
  const encodedProductName = encodeURIComponent(assetData?.product_name);
  
  const menuModel = [
    {
      label: "Edit",
      icon: <FiEdit3 />,
      command: () => {
        if (activeTab === "Active") {
          router.push(`/model-object/edit/${encodeProductName}`)
        }
      },
    },
    {
      label: "Clone",
      icon: <FiCopy />,
      command: () => {
        if (assetData && accessgroupIndexDb?.access_group_DPP?.create) {
          setSelectedClone(assetData);
          setCloneDialog(true);
        } else {
          //showToast("error", "Access Denied", "You don't have permission to clone");
        }
      },
      disabled: !accessgroupIndexDb?.access_group_DPP?.create,
    },
    {
      label: "Deactivated Alert",
      icon: <img src="/comment-remove.jpg" alt="remove-comment-icon" />,
      command: () => {},
      disabled: true,
    },
    {
      label: "Move to Room",
      icon: <img src="/logout.svg" alt="remove-comment-icon" />,
      command: () => {},
      disabled: true,
    },
    {
      label: "Delete",
      icon: <RiDeleteBinLine />,
      command: () => {
        if (accessgroupIndexDb?.access_group_DPP?.delete) {
        if (activeTab === "Active") {
          setDeleteDialog(true);
          }
        } else {
          //showToast("error", "Access Denied", "You don't have permission to delete");
        }
      },
    },
    {
      label: "View",
      icon: <IoEyeOutline />,
      command: () => {
        router.push(`/asset-series-details/${encodeProductName}`);
      },
    },
    {
      label: "Model View",
      icon: <IoEyeOutline />,
      command: () => {
        router.push({ pathname: "/asset-series/model-view", query: {value: encodedProductName, type: "model"} })
      },
    },
  ];

  // const fetchAssetData = async (productName) => {
  //   try {
  //     const response = await fetchAssetsByProduct(productName);
  //     setAssetCardValues(response);
    
  //   } catch (error) {
  //     console.error("Failed to fetch access group:", error);
  //     if (axios.isAxiosError(error) && error.response) {
  //       showToast(toast, "error", "Error", error.response?.data.message);
  //     } else {
  //       showToast(toast, "error", "Error", "An unexpected error occurred");
  //     }
  //   }
  // };

  // useEffect(() => {
  //   fetchAssetData(product_name);
  // }, []);

  return (
    <>
      <Toast ref={toast} />
      {showContextMenu && <ContextMenu model={menuModel} ref={cm} />}
      <div
        className="asset-series-card"
        onClick={() =>
          router.push(`/asset-series-details/${encodeProductName}`)
        }
      >
        <div className="flex justify-content-between">
          <div className="flex asset-series-card-head">
            <div className="factory-img"></div>
            {product_image ? (
              <img
                src={product_image}
                alt="profile-image"
                className="profile-picture"
              />
            ) : (
              <div className="product-no-img"></div>
            )}
            <div>
              <p className="asset-series-name">{product_name}</p>
              <p className="asset-series-manufacturer">
                {asset_manufacturer_name}
              </p>
            </div>
          </div>
          <div>
            <button className="context-menu-icon-btn hover_state_group" onClick={handleClick} style={{height: "30px", width: "30px", borderRadius: "8px"}}>
              <img src="/context-menu.svg" alt="context-menu-icon" style={{marginLeft: "-4px",marginTop: "1px",display: "block"}}/>
            </button>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="asset-series-card-progressbar">
            <div id="leftSidebarAssistant">
              <p className="progressbar-value">
              {assetData.total_assets}
              </p>
              <svg
                id="leftSidebarAssistantOuterCircle"
                xmlns="http://www.w3.org/2000/svg"
                width="106"
                height="107"
                viewBox="0 0 106 107"
                fill="none"
              >
                <circle
                  cx="53"
                  cy="53.5"
                  r="47"
                  stroke="#F3F3F5"
                  strokeWidth="10"
                />
                <circle
                  cx="53"
                  cy="53.5"
                  r="47"
                  stroke="#FCA82B"
                  strokeWidth="10"
                  strokeDasharray="314.16" /* Circumference of the circle: 2 * Math.PI * 50 */
                  strokeDashoffset={
                    productPassOffset
                  } /* Adjust based on percentage */
                  strokeLinecap="butt"
                  transform="rotate(-90 53 53.5)" /* Rotate the circle to start from the top */
                />
              </svg>
              <svg
                id="leftSidebarAssistantInnerCircle"
                xmlns="http://www.w3.org/2000/svg"
                width="76"
                height="75"
                viewBox="0 0 76 75"
                fill="none"
              >
                <circle
                  cx="38"
                  cy="37.5"
                  r="32"
                  stroke="#F3F3F5"
                  strokeWidth="10"
                />
                <circle
                  cx="38"
                  cy="37.5"
                  r="32"
                  stroke={digitalTwinOffset > 0 ?"#3874C9" : "#F3F3F5"}
                  strokeWidth="10"
                  strokeDasharray="219.91" /* Circumference: 2 * Math.PI * 35 */
                  strokeDashoffset={
                    digitalTwinOffset
                  } /* Adjust based on percentage */
                  strokeLinecap="butt"
                  transform="rotate(-90 38 37.5)" /* Rotate to start from top */
                />
              </svg>
            </div>
          </div>
          <div className="asset-series-card-content mt-4">
            <h2 className="m-0 asset-values">
              {total_assets}
            </h2>
            <p className="m-0 assets-text">Assets</p>

            <div className="card-text-container">
              <div className="flex gap-2">
                <img src="/passport.jpg" alt="passport" />
                <p className="m-0 card-text">
                  <span className="pass-value">
                    {total_assets}
                  </span>{" "}
                  Product Passes
                  <span className="pass-percent">({passPercent}%)</span>
                </p>
              </div>
              <div className="flex gap-2 mt-2">
                <img src="/copy.jpg" alt="copy" />
                <p className="m-0 card-text">
                  <span className="twin-value">
                     {total_digital_twin}
                  </span>{" "}
                  Digital Twins
                  <span className="twin-percent"> ({twinPercent}%)</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {cloneDialog && selectedClone && (
        <CloneDialogAssetSeries
          cloneDialog={cloneDialog}
          setCloneDialog={setCloneDialog}
          activeTab={activeTab}
          selectedProduct={{ ...selectedClone }}
        />
      )}
      <DeleteDialog
        deleteDialog={deleteDialog}
        setDeleteDialog={setDeleteDialog}
        selectedValue={assetData?.product_name}
        handleDelete={handleDeleteModelObject}
        deleteItemName={assetData?.product_name}
      />
    </>
  );
};

export default SeriesCard;
