import moment from "moment";
import { fetchAssetsByProduct, fetchQrCodeById, getCompanyIfricId } from "./asset";
import { showToast } from "./toast";
import axios from "axios";
import JSZip from "jszip";
import jsPDF from "jspdf";
import { RefObject,Dispatch,SetStateAction } from "react";
import { Toast } from "primereact/toast";
import { fetchGlobalQrCodeMetadata, fetchQrCodeImage, fetchQrCodeMetadata, generateStyledQrCodeBlob, getAssetQrUrl } from "./qrCodes";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

export const formatAssetData = (assets: any[]) => {
    if (!Array.isArray(assets) || assets.length === 0) return [];
    const uniqueEntries = new Set();

     return assets
    .filter(asset => asset.batch_number 
      && asset.batch_number !== "NULL"
      && asset.creation_date) 
    .map(asset => {
      const batchNumber = asset.batch_number;
      const creationDate = moment(asset.creation_date, "DD.MM.YYYY HH:mm:ss").format("DD.MM.YYYY");
      const entry = `${batchNumber} (${creationDate})`;

      if (!uniqueEntries.has(entry)) {
        uniqueEntries.add(entry);
        return entry;
      }
      return null;
    })
    .filter(Boolean); // Remove null values (duplicates)
};

export const formatModelsData = (models: any[]) => {
    if (!Array.isArray(models) || models.length === 0) return [];
    const uniqueEntries = new Set();

    return models
    .map(({modelObject}) =>{
        const productName = modelObject?.product_name || "--";
        let productType = modelObject?.type?.split("/").pop() || "--";
        productType = productType.charAt(0).toUpperCase() + productType.slice(1);
        const formattedValue = `${productName} (${productType})`;
  
        if (!uniqueEntries.has(formattedValue)) {
          uniqueEntries.add(formattedValue);
          return formattedValue;
        }
        return null;  
    })
    .filter(Boolean);
}

export const getBatchAssets = (selectedBatchData: string[], batchData: any[]) => {
  if (!Array.isArray(selectedBatchData) || !Array.isArray(batchData)) return [];

  return batchData.filter(asset => asset.batch_number && asset.batch_number !== "NULL" )
  .filter(asset => {
    const batchNumber = asset.batch_number;
    const creationDate = moment(asset.creation_date, "DD.MM.YYYY HH:mm:ss").format("DD.MM.YYYY");

    const formattedEntry = `${batchNumber} (${creationDate})`;
    return selectedBatchData.includes(formattedEntry);
  });
};

export const getCreatedAtAssets = (
  fromDatetime24h: string,
  toDatetime24h: string,
  batchData: any[]
) => {
  if (!fromDatetime24h || !toDatetime24h) return [];
  // Convert dates to the required format using moment
  const formatDate = (date: string) => moment(date).format("DD.MM.YYYY HH:mm:ss");

  const fromDate = formatDate(fromDatetime24h);
  const toDate = formatDate(toDatetime24h);

  //vice-versa condition ask
  // Determine min and max date to handle reversed inputs
  const minDate = fromDate < toDate ? fromDate : toDate;
  const maxDate = fromDate > toDate ? fromDate : toDate;

  return batchData.filter((asset) => {
    const assetDate = asset.creation_date; // Already in "DD.MM.YYYY HH:mm:ss" format
    return assetDate >= minDate && assetDate <= maxDate;
  });

};

export const getProductModelAssets = (selectedModelsData: string[], productModelsData: any[],batchData) => {
  const selectedNames = selectedModelsData?.map((name) => name.split(" (")[0]); // Extract product name before " ("
  const selectedProductModels = productModelsData.filter((model) => selectedNames?.includes(model.product_name));

 const matchedAssets = batchData.filter((asset) => 
  selectedProductModels.some((model) => model.product_name === asset.product_name)
);
return matchedAssets; 
};

export const validateSerialRange = (fromSerial:string, toSerial:string):boolean => {
  const extractPrefix = (serial: string): string => serial.replace(/\d+$/, ""); 

  const fromPrefix = extractPrefix(fromSerial);
  const toPrefix = extractPrefix(toSerial);
  return fromPrefix === toPrefix; 
};

export const getSerialNumberProducts = (
  fromSerial: string,
  toSerial: string,
  batchData: { asset_serial_number: string }[]
) => {
  if (!fromSerial || !toSerial) return [];
  const fromNumeric = extractNumeric(fromSerial);
  const toNumeric = extractNumeric(toSerial);
  const prefix = extractPrefix(fromSerial);
  const isIncrementalSearch = toNumeric > fromNumeric;

  const filteredData = batchData
    .map((item) => ({
      ...item,
      numericValue: extractNumeric(item.asset_serial_number),
      prefix: extractPrefix(item.asset_serial_number),
    }))
    .filter((item) => item.prefix === prefix)
    .filter((item) => {
      if (isIncrementalSearch) {
        return (
          item.numericValue >= fromNumeric && item.numericValue <= toNumeric
        );
      } else {
        return (
          item.numericValue <= fromNumeric && item.numericValue >= toNumeric
        );
      }
    })
    .sort((a, b) => a.numericValue - b.numericValue);
  return filteredData;
};

const extractNumeric = (serial: string): number => {
  const numPart = serial.match(/(\d+)$/)?.[0]; 
  return numPart ? parseInt(numPart, 10) : 0; 
};

const extractPrefix = (serial: string): string => {
  return serial.replace(/(\d+)$/, ""); // Remove only trailing numbers
};

export const handleSerialValidation = (fromSerialNumber:string,toSerialNumber:string,setSerialErrorMessage:Dispatch<SetStateAction<string>>) => {
  if (fromSerialNumber && toSerialNumber) {
    if (!validateSerialRange(fromSerialNumber, toSerialNumber)) {
      setSerialErrorMessage("Mismatch serial number.");
      return;
    }
  }
  setSerialErrorMessage(""); 
}

export const imageFormatOptions =[
  {label:"PNG", value:"png"},
  {label:"JPG", value:"jpg"},
  {label:"SVG", value:"svg"}
]

  export const formatSizes = {
    a0: [841, 1189],
    a1: [594, 841],
    a2: [420, 594],
    a3: [297, 420],
    a4: [210, 297],
    a5: [148, 210],
    a6: [105, 148],
    a7: [74, 105],
    a8: [52, 74],
    a9: [37, 52],
    a10: [26, 37]
  };
  
  export const paperSizeOptions = Object.entries(formatSizes).map(([key, [width, height]]) => ({
    label: `${key.toUpperCase()} (${width} x ${height} mm)`,
    value: key,
    disabled: ["a5","a6","a7", "a8", "a9", "a10"].includes(key)
  }));

  const renderQrCode = async (assetId: string): Promise<Blob | null> => {
    try {
      const QRCodeStyling = (await import("qr-code-styling")).default;
      const qrCodeInstance = new QRCodeStyling({
        width: 300,
        height: 300,
        data: assetId,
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

      // Get the rendered QR code as a PNG image
      const pngBlob = await qrCodeInstance.getRawData("png");

      return pngBlob;
    } catch (error) {
      return null;
    }
  };

  const generateQRCode = async (assetId: string,toast) => {
    const qrCodeBlob = await renderQrCode(assetId);
    if (qrCodeBlob) {
      return qrCodeBlob;
    } else {
      showToast(toast, "error", "Error", "Failed to generate QR code");
      return null;
    }
  };

  const updatePrintColumn = async (
    company_ifric_id: string,
    filter_type: string,
    filter_value: string[], 
    toast: React.RefObject<Toast>
  ): Promise<void> => {
    try {
   const response= await axios.patch( BACKEND_API_URL +
        `/asset-cache/update-print-for-assets/${company_ifric_id}`,
        { filter_type, filter_value },
        { 
          headers: { "Content-Type": "application/json" }
        }
      );

           
      if(response.status === 200){
        showToast(
          toast,
          "success",
          "Update Successful",
          "Print column updated successfully."
        );
      }
      

    } catch (error) {
      console.error("API Error:", error);
      showToast(
        toast,
        "error",
        "Update Failed",
        "Failed to update print column."
      );
    }
  };

 const fetchQRCode = async (
  assetId: string, 
  productName: string, 
  accessgroupIndexDb: any, 
  toast: RefObject<Toast>
): Promise<Blob | null> => {
  try {
    if (!accessgroupIndexDb?.company_ifric_id) {
      return await generateBasicQRCode(productName || assetId, toast);
    }
    
    const assetQrUrl = getAssetQrUrl(assetId);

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
            style: metadata.styling_properties.style || "square",
            logoImage: metadata.company_logo || "",
            ifric_watermark: metadata.ifric_watermark, 
            brand_accent_color: metadata.brand_accent_color 
          };
          
          const qrContent = assetQrUrl;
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
    
    // Try to get global QR code styling
    const globalMetadata = await fetchGlobalQrCodeMetadata("global", accessgroupIndexDb.company_ifric_id);
    
    if (globalMetadata) {
      try {
        const QRCodeStyling = (await import("qr-code-styling")).default;
      
        const styleSettings = {
          dotsColor: globalMetadata.styling_properties.dotsColor || "#000000",
          backgroundColor: globalMetadata.styling_properties.backgroundColor || "#FFFFFF",
          markerBorderColor: globalMetadata.styling_properties.markerBorderColor || "#000000",
          markerCenterColor: globalMetadata.styling_properties.markerCenterColor || "#000000",
          style: globalMetadata.styling_properties.style || "square",
          logoImage: globalMetadata.company_logo || "",
          ifric_watermark: globalMetadata.ifric_watermark,
          brand_accent_color: globalMetadata.brand_accent_color 
        };
        
        const qrContent = assetQrUrl;
        
        const blob = await generateStyledQrCodeBlob(QRCodeStyling, qrContent, styleSettings);
        
        if (blob) {
          return blob;
        }
      } catch (qrLibError) {
        console.error("Error generating global styled QR code:", qrLibError);
      }
    }
    
    // Fall back to basic QR code generation using product_name if available
    return await generateBasicQRCode(productName || assetId, toast);
    
  } catch (error) {
    console.error("Error in fetchQRCode:", error);
    
    // Fall back to basic QR code generation
    return await generateBasicQRCode(productName || assetId, toast);
  }
};
// Basic QR code generation as fallback
const generateBasicQRCode = async (content: string, toast: RefObject<Toast>): Promise<Blob | null> => {
  try {
    const QRCodeStyling = (await import("qr-code-styling")).default;
    const qrCodeInstance = new QRCodeStyling({
      width: 300,
      height: 300,
      data: content, // Use the content (product_name or asset ID)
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
    showToast(toast, "error", "Error", "Failed to generate QR code");
    return null;
  }
};

export const downloadAsZip = async (exportedData: {
  product_name: string;url:string, id:string
}[], filterType: string,
  filterValue: any[], toast:RefObject<Toast>,
  selectedImageOption:string,accessgroupIndexDb?: any) => {
  
      if (!exportedData || exportedData.length === 0) {
        showToast(toast, "warn", "Warning", "No assets selected to export.");
        return;
      }
      try{
        const zip = new JSZip();
        const promises = exportedData?.map(async (item) => {
        const productName = item.product_name || '';
        const assetId = item.url.split('/').pop() || '';  
          const blob = await fetchQRCode(  assetId,productName,accessgroupIndexDb,toast); 
          if (blob) {
           const sanitizedFilename = (item.id).replace(/[:*?"<>|\\/]/g, "_");
           const fileType = selectedImageOption || "png"; // Default to PNG
          // Convert Blob to the selected format
          const convertedBlob = await convertBlobToFormat(blob, fileType);       
          zip.file(`${sanitizedFilename}.${fileType}`, convertedBlob);
          }
        });
  
        // Wait for all fetchQRCode calls to complete
        await Promise.all(promises);
        // Generate the ZIP file and trigger download
        const content = await  zip.generateAsync({ type: "blob" })
          const link = document.createElement("a");
          link.href = URL.createObjectURL(content);
          link.download = "qrcodes.zip";
          link.click();
          showToast(toast, "success", "Export Successful", "QR codes have been exported as a ZIP file.");
          const companyIfricId = await getCompanyIfricId();
          await updatePrintColumn(companyIfricId, filterType, filterValue, toast);
     
      }catch (error) {
        console.error("Export failed:", error);
        showToast(toast, "error", "Export Failed", "An error occurred while exporting the ZIP file.");
      }    
       
  };

export const downloadAsPDF = async (
  exportedData: { url: string; id: string; product_name?: string }[],
  filterType: string,
  filterValue: any[],
  toast: RefObject<Toast>,
  qrCodesPerPage: number,
  selectedSize: keyof typeof formatSizes = "a4",
  accessgroupIndexDb?: any
) => {
  if (!exportedData || exportedData.length === 0) {
    showToast(toast, "warn", "Warning", "No assets selected to export.");
    return;
  }

  try {
    const productStyleAssets: { data: string | ArrayBuffer | null; id: string; index: number; styleType: string; }[] = [];
    const globalStyleAssets: { data: string | ArrayBuffer | null; id: string; index: number; styleType: string; }[] = [];
    const defaultStyleAssets: { data: string | ArrayBuffer | null; id: string; index: number; styleType: string; }[] = [];
    
    // Get page dimensions from format sizes
    const [pageWidth, pageHeight] = formatSizes[selectedSize] || formatSizes.a4; // Default to A4 if undefined
    const pdf = new jsPDF({ orientation: "p", unit: "mm", format: [pageWidth, pageHeight] });
    
    // Process in batches to prevent browser from freezing
    const batchSize = 5;
    const margin = 10; // Margin around the page
    const qrCodeSize = 50; // Size of QR code in mm
    
    // Calculate grid layout
    const gridColumns = 3;
    const qrCodesPerRow = gridColumns;
    
    let currentPage = 1;
    let currentRow = 0;
    let currentColumn = 0;
    let processedCount = 0;
    
    const QRCodeStyling = (await import("qr-code-styling")).default;
    const totalAssets = exportedData.length;
    
    for (let i = 0; i < totalAssets; i += batchSize) {
      const batch = exportedData.slice(i, i + batchSize);
      
      const batchResults = await Promise.all(batch.map(async (item, batchIndex) => {
        // Use the productName from the data, or fallback to ID
        const productName = item.product_name || '';
        // Extract assetId from the URL
        const assetId = item.url.split('/').pop() || '';
        const assetQrUrl = getAssetQrUrl(assetId);
        let blob = null;
        let styleType = 'default';
        
        // Try product-specific styling first
        if (productName && accessgroupIndexDb?.company_ifric_id) {
          try {
            const metadata = await fetchQrCodeMetadata(productName, accessgroupIndexDb.company_ifric_id);
            if (metadata && metadata.styling_properties) {
              const styleSettings = {
                dotsColor: metadata.styling_properties.dotsColor || "#000000",
                backgroundColor: metadata.styling_properties.backgroundColor || "#FFFFFF",
                markerBorderColor: metadata.styling_properties.markerBorderColor || "#000000",
                markerCenterColor: metadata.styling_properties.markerCenterColor || "#000000",
                style: metadata.styling_properties.style || "square",
                logoImage: metadata.company_logo || "",
                ifric_watermark: metadata.ifric_watermark, 
                brand_accent_color: metadata.brand_accent_color 
              };
              
              const productBlob = await generateStyledQrCodeBlob(
                QRCodeStyling, 
                assetQrUrl, 
                styleSettings
              );
              
              if (productBlob) {
                blob = productBlob;
                styleType = 'product';
              }
            }
          } catch (error) {
            console.error(`Error generating product-specific styling for ${productName}:`, error);
          }
        }
        
        // If product-specific styling failed, try global styling
        if (!blob && accessgroupIndexDb?.company_ifric_id) {
          try {
            const globalMetadata = await fetchGlobalQrCodeMetadata("global", accessgroupIndexDb.company_ifric_id);
            if (globalMetadata) {
              const styleSettings = {
                dotsColor: globalMetadata.styling_properties?.dotsColor || globalMetadata.brand_accent_color || "#000000",
                backgroundColor: globalMetadata.styling_properties?.backgroundColor || "#FFFFFF",
                markerBorderColor: globalMetadata.styling_properties?.markerBorderColor || "#000000",
                markerCenterColor: globalMetadata.styling_properties?.markerCenterColor || "#000000",
                style: globalMetadata.styling_properties?.style || "square",
                logoImage: globalMetadata.company_logo || "",
                ifric_watermark: globalMetadata.ifric_watermark,
                brand_accent_color: globalMetadata.brand_accent_color
              };
              
              const globalBlob = await generateStyledQrCodeBlob(
                QRCodeStyling,
                assetQrUrl,
                styleSettings
              );
              
              if (globalBlob) {
                blob = globalBlob;
                styleType = 'global';
              }
            }
          } catch (error) {
            console.error("Error generating global styling:", error);
          }
        }
        
        // If both failed, use default styling
        if (!blob) {
          blob = await generateBasicQRCode(productName || assetId, toast);
          styleType = 'default';
        }
        
        if (!blob) return null;
        
        // Convert blob to data URL for PDF
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = {
              data: reader.result,
              id: item.id,
              index: i + batchIndex,
              styleType: styleType
            };
            
            // Sort into appropriate category
            if (styleType === 'product') {
              productStyleAssets.push(result);
            } else if (styleType === 'global') {
              globalStyleAssets.push(result);
            } else {
              defaultStyleAssets.push(result);
            }
            
            resolve(result);
          };
          reader.readAsDataURL(blob);
        });
      }));
    }
    

    
    const addQrCodeToPdf = (result:{}) => {
      if (processedCount > 0 && processedCount % qrCodesPerPage === 0) {
        pdf.addPage();
        currentPage++;
        currentRow = 0;
        currentColumn = 0;
      }
      
      // Calculate position
      const x = margin + currentColumn * ((pageWidth - 2 * margin) / qrCodesPerRow);
      const y = margin + currentRow * (qrCodeSize + 25);
      
      // Add QR code to PDF
      pdf.addImage(result.data, "PNG", x, y, qrCodeSize, qrCodeSize);
      
      // Make the ID text bold and larger, and position it higher
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      const idText = `ID: ${result.id}`;
      pdf.text(idText, x, y + qrCodeSize + 10); 
      
      // Update position for next QR code
      currentColumn++;
      if (currentColumn >= qrCodesPerRow) {
        currentColumn = 0;
        currentRow++;
      }
      
      processedCount++;
    };
    

    // First add product-specific styled QR codes
    for (const result of productStyleAssets) {
      addQrCodeToPdf(result);
    }
    
    // Then add global styled QR codes
    for (const result of globalStyleAssets) {
      addQrCodeToPdf(result);
    }
    
    // Finally add default QR codes
    for (const result of defaultStyleAssets) {
      addQrCodeToPdf(result);
    }
    
    pdf.save(`qrcodes_${filterType}_${new Date().getTime()}.pdf`);
    
    showToast(
      toast,
      "success",
      "Export Successful",
      "QR codes have been exported as a PDF file."
    );
    
    // Update print status in backend
    const companyIfricId = await getCompanyIfricId();
    await updatePrintColumn(
      companyIfricId,
      filterType,
      filterValue,
      toast
    );
    
  } catch (error) {
    console.error("Export failed:", error);
    showToast(toast, "error", "Export Failed", "An error occurred while exporting the PDF file.");
  }
};

  const convertBlobToFormat = async (blob: Blob, format: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        if (format === "jpg" || format === "jpeg") {
          canvas.toBlob((blob) => resolve(blob!), "image/jpeg", 0.9);
        } else if (format === "png") {
          canvas.toBlob((blob) => resolve(blob!), "image/png");
        } else if (format === "svg") {
          // Convert PNG to embedded SVG
          const imgData = canvas.toDataURL("image/png");
          const svgContent = `
            <svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">
              <image href="${imgData}" x="0" y="0" height="${canvas.height}" width="${canvas.width}" />
            </svg>
          `;
          resolve(new Blob([svgContent], { type: "image/svg+xml" }));
        } else {
          console.warn("Unsupported format selected, defaulting to PNG.");
          canvas.toBlob((blob) => resolve(blob!), "image/png");
        }
        URL.revokeObjectURL(url);
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  



