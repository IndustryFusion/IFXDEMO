import { fetchQrCodeById } from "@/utility/asset";
import { showToast } from "@/utility/toast";
import axios from "axios";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useRef, useState } from "react";
import JSZip from "jszip";
import jsPDF from "jspdf";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import { ProgressBar } from "primereact/progressbar";
import { 
  fetchQrCodeMetadata, 
  fetchGlobalQrCodeMetadata, 
  generateStyledQrCodeBlob, 
  fetchQrCodeImage, 
  getAssetQrUrl 
} from "@/utility/qrCodes";

const ExportQRDialog: React.FC<any> = ({
  exportQRProp,
  setExportQRProp,
  assetsSelected,
  accessgroupIndexDb
}) => {
  const [qrCodesPerPage, setQrCodesPerPage] = useState(4);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingMessage, setProcessingMessage] = useState("");
  const toast = useRef(null);


  const fetchQRCode = async (assetId: string, productName: string) => {
  try {
 

    
    if (!assetId || !accessgroupIndexDb?.company_ifric_id) {
      return await generateBasicQRCode(productName || assetId);
    }
    
    const assetQrUrl = getAssetQrUrl(productName);

    if (productName) {
      const metadata = await fetchQrCodeMetadata(productName, accessgroupIndexDb.company_ifric_id);

      if (metadata) {

        try {
      
          const QRCodeStyling = (await import("qr-code-styling")).default;
          const styleSettings = {
            dotsColor: metadata.styling_properties.dotsColor || "#000000",
            backgroundColor: metadata.styling_properties.backgroundColor || "#FFFFFF",
            markerBorderColor: metadata.styling_properties.markerBorderColor || "#000000",
            markerCenterColor: metadata.styling_properties.markerCenterColor || "#000000",
            style: metadata.styling_properties.style || "square"
          };
          
          const qrContent = metadata.qrContent || productName || assetQrUrl;
          
          const blob = await generateStyledQrCodeBlob(
            QRCodeStyling, 
            qrContent, 
            styleSettings
          );
          
          if (blob) {
            return blob;
          } 
        } catch (qrLibError) {
          console.error("Error generating product-specific QR code:", qrLibError);
        }
      } 
    }
    
    const globalMetadata = await fetchGlobalQrCodeMetadata("global",accessgroupIndexDb.company_ifric_id);
    
    if (globalMetadata) {
     
      try {

        const QRCodeStyling = (await import("qr-code-styling")).default;
        
        const styleSettings = {
          dotsColor: globalMetadata.dotsColor || "#000000",
          backgroundColor: globalMetadata.backgroundColor || "#FFFFFF",
          markerBorderColor: globalMetadata.markerBorderColor || "#000000",
          markerCenterColor: globalMetadata.markerCenterColor || "#000000",
          style: globalMetadata.style || "square"
        };

        
        const qrContent = productName || assetQrUrl;
       
        const blob = await generateStyledQrCodeBlob(QRCodeStyling, qrContent, styleSettings);
        
        if (blob) {
         
          return blob;
        }
      } catch (qrLibError) {
        console.error(" Error generating global styled QR code:", qrLibError);
      }
    } 
    
  } catch (error) {
    return await generateBasicQRCode(assetId);
  }
};

  // Generate a basic QR code as fallback
  const generateBasicQRCode = async (content) => {
    try {
      const QRCodeStyling = (await import("qr-code-styling")).default;
      const qrCodeInstance = new QRCodeStyling({
        width: 300,
        height: 300,
        data: content, 
        image: "/industryFusion_icon-removebg-preview.png",
        dotsOptions: {
          color: "#000000",
          type: "square",
        },
        backgroundOptions: {
          color: "#FFFFFF",
        },
        cornersSquareOptions: {
          color: "#000000",
        },
        cornersDotOptions: {
          color: "#000000",
        },
        imageOptions: {
          crossOrigin: "anonymous",
        },
      });

      return await qrCodeInstance.getRawData("png");
    } catch (error) {
      console.error("Error generating basic QR code:", error);
      if (toast.current) {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: "Failed to generate QR code"
        });
      }
      return null;
    }
  };

  const downloadAsZip = async () => {
    if (!assetsSelected || assetsSelected.length === 0) {
      showToast(toast, "warn", "Warning", "No assets selected to export.");
      return;
    }

    try {
      setLoading(true);
      setProgress(0);
      
      const zip = new JSZip();
      const totalAssets = assetsSelected.length;
      
      // Process in batches to prevent browser from freezing
      const batchSize = 5;
      
      for (let i = 0; i < totalAssets; i += batchSize) {
        const batch = assetsSelected.slice(i, i + batchSize);
        
        await Promise.all(batch.map(async (asset, batchIndex) => {
          // Use product_name as the primary identifier for QR code
          const blob = await fetchQRCode(asset.id, asset.product_name);
          if (blob) {
            // Create filename using product_name and serial number for better organization
            const fileName = asset.product_name 
              ? `${asset.product_name}_${asset.asset_serial_number || asset.id.slice(-6)}.png`
              : `${asset.asset_serial_number || asset.id.slice(-6)}.png`;
              
            zip.file(fileName, blob);
          }
          
          // Update progress
          const overallIndex = i + batchIndex;
          setProgress(Math.round(((overallIndex + 1) / totalAssets) * 100));
        }));
      }
      
      setProcessingMessage("Generating ZIP file...");
      
      // Generate the ZIP file and trigger download
      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(content);
      link.download = "qrcodes.zip";
      link.click();
      
      showToast(toast, "success", "Success", "QR codes downloaded successfully as ZIP");
    } catch (error) {
      console.error("Error generating ZIP:", error);
      showToast(toast, "error", "Error", "Failed to generate ZIP file");
    } finally {
      setLoading(false);
      setProcessingMessage("");
    }
  };

  const downloadAsPDF = async () => {
    if (!assetsSelected || assetsSelected.length === 0) {
      showToast(toast, "warn", "Warning", "No assets selected to export.");
      return;
    }

    try {
      setLoading(true);
      setProgress(0);
      
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margin = 10; // Margin around the page
      const qrCodeSize = 50;
      
      // Calculate grid layout
      const gridColumns = 3;
      const maxQrCodesPerPage = qrCodesPerPage || 6;
      
      let currentPage = 1;
      let currentRow = 0;
      let currentColumn = 0;
      let assetsProcessed = 0;
      
      // Process in batches to prevent browser from freezing
      const batchSize = 5;
      const totalAssets = assetsSelected.length;
      
      for (let i = 0; i < totalAssets; i += batchSize) {
        const batch = assetsSelected.slice(i, i + batchSize);
        setProcessingMessage(`Processing QR codes ${i + 1}-${Math.min(i + batchSize, totalAssets)} of ${totalAssets}...`);
        
        // Process batch of QR codes
        const qrCodePromises = batch.map(async (asset, batchIndex) => {
          // Use product_name as the primary identifier for QR code
          const blob = await fetchQRCode(asset.id, asset.product_name);
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve({
                data: reader.result,
                asset: asset,
                index: i + batchIndex
              });
            };
            reader.readAsDataURL(blob);
          });
        });
        
        const qrCodeResults = await Promise.all(qrCodePromises);
        
        // Add each QR code to PDF
        for (const result of qrCodeResults.filter(Boolean)) {
          const { data, asset, index } = result;
          
          // Check if we need to add a new page
          if (assetsProcessed > 0 && assetsProcessed % maxQrCodesPerPage === 0) {
            pdf.addPage();
            currentPage++;
            currentRow = 0;
            currentColumn = 0;
          }
          
          // Calculate position
          const x = margin + currentColumn * ((pageWidth - 2 * margin) / gridColumns);
          const y = margin + currentRow * (qrCodeSize + 20);
          
          // Add QR code to PDF
          pdf.addImage(data, "PNG", x, y, qrCodeSize, qrCodeSize);
          
          // Add product name as primary identifier
          pdf.setFontSize(8);
          
          if (asset.product_name) {
            const productName = asset.product_name.length > 20 
              ? asset.product_name.substring(0, 20) + "..." 
              : asset.product_name;
            
            pdf.text(productName, x, y + qrCodeSize + 5);
          }
          
          // Add serial number below product name
          const serialNumber = asset.asset_serial_number || asset.id.slice(-6);
          pdf.text(`S/N: ${serialNumber}`, x, y + qrCodeSize + 10);
          
          // Update position for next QR code
          currentColumn++;
          if (currentColumn >= gridColumns) {
            currentColumn = 0;
            currentRow++;
          }
          
          assetsProcessed++;
          
          // Update progress
          setProgress(Math.round(((Number(index) + 1) / totalAssets) * 100));
        }
      }
      
      setProcessingMessage("Generating PDF file...");
      pdf.save("qrcodes.pdf");
      
      showToast(toast, "success", "Success", "QR codes downloaded successfully as PDF");
    } catch (error) {
      console.error("Error generating PDF:", error);
      showToast(toast, "error", "Error", "Failed to generate PDF file");
    } finally {
      setLoading(false);
      setProcessingMessage("");
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        visible={exportQRProp}
        modal
        header="Export QR"
        draggable={false}
        resizable={false}
        style={{ width: "40rem" }}
        onHide={() => !loading && setExportQRProp(false)}
        closable={!loading}
      >
        {loading ? (
          <div className="p-3">
            <h4>{processingMessage}</h4>
            <ProgressBar value={progress} />
          </div>
        ) : (
          <div className="flex flex-column gap-3 p-3">
            <div className="flex justify-content-between align-items-center">
              <Button className="mr-4 export-qr-btn" onClick={downloadAsZip}>
                Export as ZIP
              </Button>
              <Button className="export-qr-btn" onClick={downloadAsPDF}>
                Export as PDF
              </Button>
              <div className="field">
                <label htmlFor="qrPerPage" className="mr-2">
                  QR Codes per Page
                </label>
                <InputText
                  id="qrPerPage"
                  type="number"
                  value={qrCodesPerPage}
                  onChange={(e) => setQrCodesPerPage(Number(e.target.value))}
                  min={1}
                  max={12}
                  style={{ width: "100px" }}
                />
              </div>
            </div>
            
            <div className="text-sm mt-3">
              Selected assets: {assetsSelected?.length || 0}
            </div>
            
            <div className="info-text mt-3">
              <small>
                QR codes will be generated using product names instead of asset IDs 
                for better readability and identification.
              </small>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
};

export default ExportQRDialog;