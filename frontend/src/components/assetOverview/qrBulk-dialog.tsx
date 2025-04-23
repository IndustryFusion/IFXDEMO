
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import React, { useEffect, useRef, useState, useMemo } from 'react'
import "../../styles/bulk-qr.css"
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState, store } from "@/redux/store";
import { fetchAssetSeriesAsync, selectAssetSeries } from '@/redux/asset-series/assetSeriesSlice';
import {  downloadAsPDF, downloadAsZip, formatAssetData, formatModelsData, getBatchAssets, getCreatedAtAssets, getProductModelAssets, getSerialNumberProducts, handleSerialValidation, paperSizeOptions ,imageFormatOptions,validateSerialRange } from '@/utility/bulk-qr';
import { MultiSelect } from 'primereact/multiselect';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { RadioButton } from 'primereact/radiobutton';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

interface QrBulkDialogProps{
  qrBulkDialog: boolean; 
  setQrBulkDialog: (value: boolean) => void; 
  assetsSelected?: any[]; 
  modelAsset?: string; 
  accessgroupIndexDb:{}
}

type ExportDataType = {
  filter_type: string;
  filter_value: string[];
  urls: { url: string; id: string; product_name?: string }[];

};

const QrBulkDialog:React.FC<QrBulkDialogProps> = ({
  qrBulkDialog,
  setQrBulkDialog,
  assetsSelected=[] ,
  modelAsset ,
  accessgroupIndexDb  

}) => {
   const { t } = useTranslation("bulk-qr");
   const destinationOptions =[
    {label: t("bulk-qr:export_zip_file"),value:"zip"},
    {label: t("bulk-qr:export_pdf_file"), value:"pdf"}
    ]
    const [fromDatetime24h, setFromDateTime24h] = useState(new Date());
    const [toDatetime24h, setToDateTime24h] = useState(null);
    const [fromSerialNumber, setFromSerialNumber]= useState("");
    const [toSerialNumber, setToSerialNumber]= useState("");
    const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
    const seriesData = useSelector(selectAssetSeries);
    const [batchData, setBatchData]=useState(assetData);
    const [selectedBatchData, setSelectedBatchData] = useState([]);
    const [productModelsData, setProductModelsData]=useState(seriesData);
    const [selectedDestination, setSelectedDestination] = useState(destinationOptions[0].value);
    const [qrCodesPerPage, setQrCodesPerPage] = useState(4);
    const [selectedSize, setSelectedSize] = useState<string>("a4");
    const [exportDataCount, setExportDataCount] = useState<number>(0);
    const [serialError, setSerialError] = useState(false);
    const [serialErrorMessage, setSerialErrorMessage] = useState("");
    const [selectedImageOption, setSelectedImageOption] = useState("png");
    const [loading, setLoading] = useState(true);
    const [exportLoading, setExportLoading] = useState(false);
    const toast = useRef<Toast>(null);
    const dispatch = useDispatch()
    const router = useRouter();
    const [inputLabel, setInputLabel] = useState(router.pathname === "/dashboard" ? "timeframe":
      router.pathname.includes("/asset-series-details") ? "productModel"
       : "products");

    const formattedAssetData = formatAssetData(batchData);
    const formattedModelData = formatModelsData(productModelsData);
    const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
    const modelValue = formattedModelData.find(model => model?.includes(modelAsset))
    const [selectedModelsData, setSelectedModelsData] = useState(router.pathname.includes("/asset-series-details") && modelValue ? [modelValue] :[]);


    useEffect(() => {
      if(!seriesData?.length){
       dispatch(fetchAssetSeriesAsync());
      }
     },[dispatch])
 
     useEffect(()=>{
       if(seriesData){
         setProductModelsData(seriesData)
       }
     },[seriesData]);


    useEffect(() => {
      if (formattedModelData.length > 0) {
        setLoading(false); 
      }
    }, [formattedModelData]);

    const handleBlur = () => {
      handleSerialValidation(fromSerialNumber, toSerialNumber, setSerialErrorMessage);
    };

    const getExportData = async (): Promise<ExportDataType | []>  => {
      const baseUrl = environment === 'production'
      ? 'https://passport.ifric.org/'
      : 'https://dev-passport.ifric.org/';

      if (inputLabel === "batch" ) {
        const filterValuesData = selectedBatchData.map((asset) => asset.replace(/\s*\(.*?\)$/, "").trim()) .filter(Boolean);

        const batch = getBatchAssets(selectedBatchData, batchData);

        const batchQrUrls = batch.map(item => ({
            url: `${baseUrl}${item.id}`,
            id:  `${item.batch_number}-${item.id.split("-").pop()}`,
            product_name:`${item.product_name}`
          }));

           return {
            filter_type: "batch_number",
            filter_value: filterValuesData,
            urls: batchQrUrls,  
          };       
      } else if (inputLabel === "products" && assetsSelected.length > 0) {
        const filterValuesData = assetsSelected.map(asset => asset?.id).filter(Boolean)
        console.log("assetsSelected",assetsSelected)
        const AssetQrUrls = assetsSelected.map(item =>  ({
          url: `${baseUrl}${item.id}`,
          id: item.id.split("-").pop(),
          product_name:item.product_name
        }));
        return{
          filter_type: "id",
          filter_value: filterValuesData,
          urls: AssetQrUrls
        } 
      } else if (inputLabel === "timeframe") {
        const time = getCreatedAtAssets(fromDatetime24h, toDatetime24h, batchData);        
        const filterValuesData = time.map(asset => asset?.id).filter(Boolean)
          const timeQrUrls = time.map(item =>  ({
            url: `${baseUrl}${item.id}`,
            id: `${ item.creation_date}-${item.id.split("-").pop()}`,
            product_name:`${item.product_name}`
          }));
          return {
            filter_type: "id",
            filter_value: filterValuesData,
            urls: timeQrUrls
          };
      } else if (inputLabel === "productModel") {
        const model = getProductModelAssets(selectedModelsData, productModelsData,batchData);
        const filterValuesData = selectedModelsData?.map((asset) => asset.replace(/\s*\(.*?\)$/, "").trim()) .filter(Boolean);

        const modelQrUrls = model.map((item) => ({
          url: `${baseUrl}${item.id}`,
          id: `${item.product_name}-${item.id.split("-").pop()}`,
          product_name:`${item.product_name}`
        }));

        return {
          filter_type: "product_name",
          filter_value: filterValuesData,
          urls: modelQrUrls,
        };

      } else if (inputLabel === "serialnumber") {
        if(fromSerialNumber && toSerialNumber){
          if(validateSerialRange(fromSerialNumber, toSerialNumber)){
          const serial = getSerialNumberProducts(fromSerialNumber,toSerialNumber, batchData);
          const filterValuesData = serial.map(asset => asset?.id).filter(Boolean);
          
          const serialQrUrls = serial?.map(item =>  ({
          url: `${baseUrl}${item.id}`,
          id:  item.id.split("-").pop(),
          product_name: item.product_name
        }));

        return {
          filter_type: "id",
          filter_value: filterValuesData,
          urls: serialQrUrls
        };
          }
        }
      }
      return [];
    };

    //second solution for infinite rendering
 /*    const memoizedExportDataCount  = useMemo(() => {
      const fetchData = async () => {
        const data = await getExportData();
        return data?.length || 0;

      }
      return fetchData();
    }, [inputLabel, assetsSelected, selectedBatchData, batchData, 
        fromDatetime24h, toDatetime24h, selectedModelsData, productModelsData, 
        fromSerialNumber, toSerialNumber]);
    
    useEffect(() => {
      memoizedExportDataCount .then((count:number) => setExportDataCount(count));
    }, [exportDataCount]); */

    //First solution for Infite rendering

    useEffect(() => {
      getExportData().then(data => {
        //setExportDataCount(data?.length || 0);
        setExportDataCount(prevCount => (data.urls?.length !== prevCount ? data?.urls?.length || 0 : prevCount || 0));
      });
    }, [inputLabel, assetsSelected, selectedBatchData, batchData,
      fromDatetime24h, toDatetime24h, selectedModelsData, productModelsData, fromSerialNumber, toSerialNumber]);
     

    useEffect(() => {
      if (inputLabel === "serialnumber") {
        // Check if both serial numbers are provided
        if (!fromSerialNumber || !toSerialNumber) {
          setSerialError(true); // Show error message
        } else {
          setSerialError(false); // Clear error when valid
        }
      } else {
        setSerialError(false); // Clear error if inputLabel is not "serialnumber"
      }
    }, [fromSerialNumber, toSerialNumber, inputLabel]);
   

    const handleExport = async () => {
      setExportLoading(true);
      try {
        const exportData = await getExportData();
         // Handle the case where exportData is an empty array
        if ( Array.isArray(exportData)) {
          console.error("Export data is an empty array.");
          return; 
        }

        if (selectedDestination === "zip") {
          await downloadAsZip(exportData.urls, exportData.filter_type, exportData.filter_value, toast, selectedImageOption,accessgroupIndexDb); 
        } else if (selectedDestination === "pdf") {
         await downloadAsPDF(exportData.urls, exportData.filter_type, exportData.filter_value, toast, qrCodesPerPage, selectedSize, accessgroupIndexDb);
        }
      } catch (error) {
        console.error("Export failed:", error);
        toast.current?.show({ severity: "error", summary: "Export Failed", detail: "An error occurred during export." });
      } finally {
        setExportLoading(false); // Set to false only after the export completes
      }
    };

    const headerMessage = ()=>{
      return (
        <div className='qr_dialog_header_message'>
          <img src="/info-circle-icon.svg" alt="info-circle-icon"></img>
          <div>{t("bulk-qr:qr_dialog_header_message_1")} 
            <span className='text-weight-medium'>{t("bulk-qr:qr_dialog_header_message_2")} </span>
            {t("bulk-qr:qr_dialog_header_message_3")} 
              <span className='text-weight-medium'>{t("bulk-qr:qr_dialog_header_message_4")} </span></div>
        </div>
      )
    }
    
    const footerContent = (     
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1px', paddingTop: '10px' }}>        
          <Button
            className="discard-qr-btn mr-3"
            onClick={() => setQrBulkDialog(false)}
          >
              <div className=" flex align-items-center btn-content gap-2">
              <p className="m-0">{t("bulk-qr:discard")}</p>
              <img src="/cancel-circle.svg" alt="cancel-icon" />
            </div>
          </Button>
          <Button
          className="export-qr-bulk"
          onClick={() => handleExport()} 
          autoFocus >
            <div className="flex align-items-center btn-content gap-2">
            <p className="m-0">{t("bulk-qr:export")}</p>
             <img src="/file-export.svg" alt="export-icon"/>
            </div>
         </Button>
          </div>     
      );

      const qrCodeMessage =
     selectedDestination === "zip"
     ? t("export_zip", { format: selectedImageOption.toUpperCase() })
    : selectedDestination === "pdf"
      ? t("export_pdf", { size: selectedSize.toUpperCase() })
      : "";

    return (
      <>
        <Toast ref={toast} />
        <Dialog
          header={t("bulk-qr:dialog_header_text")}
          footer={exportLoading ? "": footerContent}
          visible={qrBulkDialog}
          style={{ width: "60vw" }}
          onHide={() => {
            if (!qrBulkDialog) return;
            setQrBulkDialog(false);
          }}
          className={`clone-dialog qr-bulk-dialog ${exportLoading ? 'fade-out' : ''}`}
        >
           {exportLoading ? (
                    <div className="card flex justify-content-center align-items-center flex-column">
                        <ProgressSpinner
                            style={{ width: "50px", height: "50px" }}
                            strokeWidth="6"
                            fill="var(--surface-ground)"
                            animationDuration=".5s"
                            className="custom-spinner"
                        />
                        <h2 className='export-qr-heading mb-0'>{t("bulk-qr:export_qr_heading")}</h2>
                        <p className='export-qr-subtext'>{exportDataCount} {t("bulk-qr:export_qr_subtext")}</p>
                    </div>
                ) : (
                  <>
                   {/* <div className="flex justify-content-center align-items-center gap-3 qr-header-container">
            <img src="/info-circle-icon.svg" alt="info-circle-icon" />
            <p className="qr-heading-text">
              Export and print your Digital Product Passport QR Codes in bulk.
              By selecting the output you can export your product’s QR Codes as
              <span className="qr-heading-text-bold"> PDF, ZIP </span>
              or directly print them with a
              <span className="qr-heading-text-bold"> label printer.</span>
            </p>
          </div> */}
          <Message className="global-message" content={headerMessage}/>
          <div>
            <h4 className="print-heading">{t("bulk-qr:print_mode")}</h4>
            <div className="print-model-item">
              <div className="flex gap-2 align-items-center">
                <RadioButton
                  name="timeframe"
                  value="timeframe"
                  onChange={(e) => setInputLabel(e.value)}
                  checked={inputLabel === "timeframe"}
                  inputId='timeframe'
                />
                <label className="print-label" htmlFor="timeframe">
                {t("bulk-qr:timeframe")} 
                </label>
              </div>
              <div className="mt-2 ml-5 disable-print-mode flex gap-2">
                <div className="relative">
                  <span> {t("bulk-qr:from")}  </span>
                  <img
                    className="calendar-img"
                    src="/calendar-icon.svg"
                    alt="calendar-icon"
                  />
                  <Calendar
                    id="calendar-24h"
                    value={fromDatetime24h}
                    onChange={(e) => setFromDateTime24h(e.value)}
                    showTime
                    hourFormat="24"
                    dateFormat="dd.mm.yy"
                    className="print-mode mx-2"
                    inputClassName="custom-calendar-input"
                    onBlur={() => setInputLabel("timeframe")}
                  />
                  <img
                    className="calendar-dropdown-img"
                    src="/arrow-down-img.svg"
                    alt="arrow-down-icon"
                  />
                </div>
                <div className="relative">
                  <span>{t("bulk-qr:to")} </span>
                  <img
                    className="to-calendar-img"
                    src="/calendar-icon.svg"
                    alt="calendar-icon"
                  />
                  <Calendar
                    id="calendar-24h"
                    value={toDatetime24h}
                    onChange={(e) => setToDateTime24h(e.value)}
                    showTime
                    hourFormat="24"
                    dateFormat="dd.mm.yy"
                    className="print-mode mx-2"
                    inputClassName="custom-calendar-input"
                    onBlur={() => setInputLabel("timeframe")}
                  />
                  <img
                    className="calendar-dropdown-img"
                    src="/arrow-down-img.svg"
                    alt="arrow-down-icon"
                  />
                </div>
              </div>
            </div>
            {router.pathname !== "/dashboard" && (
              <div className="print-model-item">
              <div className="flex gap-2 align-items-center">
                <RadioButton
                  value="products"
                  name="products"
                  onChange={(e) => setInputLabel(e.value)}
                  checked={inputLabel === "products"}
                  inputId='products'
                />
                <label htmlFor="products" className="print-label">
                {t("bulk-qr:products")} 
                </label>
              </div>
              <div className="print-mode products-content mt-2 ml-5" onClick={()=>{setInputLabel("products")}}>
                <span className="products-count">{assetsSelected?.length}</span>
                <span className="print-label"> {t("bulk-qr:products_selected")}</span>
              </div>
            </div>
            )}
            <div className="print-model-item disable-batch">
              <div className="flex gap-2">
                <RadioButton
                  value="batch"
                  name="batch"
                  onChange={(e) => setInputLabel(e.value)}
                  checked={inputLabel === "batch"}
                  inputId='batch'
                />
                <label htmlFor="batch" className="print-label">
                {t("bulk-qr:batch")} 
                </label>
              </div>
              <MultiSelect
                value={selectedBatchData}
                options={formattedAssetData}
                onChange={(e) => setSelectedBatchData(e.value)}
                className="print-mode mt-2 ml-5"
                display="chip"
                filter
                onBlur={() => setInputLabel("batch")}
              />
            </div>
            <div className="print-model-item disable-product-model">
              <div className="flex gap-2">
                <RadioButton
                  name="productModel"
                  value="productModel"
                  onChange={(e) => setInputLabel(e.value)}
                  checked={inputLabel === "productModel"}
                  inputId='productModel'
                />
                <label htmlFor="productModel" className="print-label">
                {t("bulk-qr:product_model")} 
                </label>
              </div>
              <MultiSelect
                value={selectedModelsData}
                options={formattedModelData}
                onChange={(e) => setSelectedModelsData(e.value)}
                className="print-mode mt-2 ml-5"
                display="chip"
                placeholder={loading ? "Loading..." : ""}
                disabled={loading}
                filter
                onBlur={() => setInputLabel("productModel")}
              />
            </div>
            <div className="print-model-item" >   
              <div className="flex gap-2">
                <RadioButton
                  name="serialnumber"
                  value="serialnumber"
                  onChange={(e) => setInputLabel(e.value)}
                  checked={inputLabel === "serialnumber"}
                  inputId='serialnumber'
                />
                <label htmlFor="serialnumber" className="print-label">
                {t("bulk-qr:serial_number_range")}
                </label>
              </div>
              <div className="flex gap-2 align-items-center print-mode mt-2 ml-5">
                <div>
                  <InputText
                    className=""
                    value={fromSerialNumber || ""}
                    onChange={(e) => setFromSerialNumber(e.target.value)}
                    onBlur={handleBlur}
                    onFocus={() => setInputLabel("serialnumber")}
                  />
                </div>
                <span>{t("bulk-qr:to")}</span>
                <div>
                  <InputText
                    value={toSerialNumber || ""}
                    onChange={(e) => setToSerialNumber(e.target.value)}
                    onBlur={handleBlur}
                    onFocus={() => setInputLabel("serialnumber")}
                  />
                </div>
              </div>
              {serialErrorMessage ? (
                    <p className="format-msg ml-5 error-msg">
                      {serialErrorMessage}
                    </p>
                ) :
               (serialError && (!fromSerialNumber || !toSerialNumber) && (
                <p className="format-msg ml-5">
                  {t("bulk-qr:enter")} {!fromSerialNumber && "from"}
                  {!fromSerialNumber && !toSerialNumber && " - "}
                  {!toSerialNumber && "to"} {t("bulk-qr:serial_number")}
                </p>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <h4 className="print-heading">{t("bulk-qr:print_settings")}</h4>
            <div className="print-setting-item">
              <label className="print-label mb-2">{t("bulk-qr:destination")}</label>
              <div className="destination-item">
                <Dropdown
                  value={selectedDestination}
                  options={destinationOptions}
                  optionLabel="label"
                  placeholder=""
                  onChange={(e) => setSelectedDestination(e.value)}
                  className="destination-dropdown"
                  panelClassName='global_dropdown_panel'
                />
                <img src="/arrow-down-img.svg" alt="arrow-down-icon" />
              </div>
            </div>
            { selectedDestination === "zip" &&
                  (<div className="print-setting-item">
                  <label className="print-label">{t("bulk-qr:format")}</label>
                  <div className="destination-item">
                    <Dropdown
                      value={selectedImageOption}
                      options={imageFormatOptions}
                      optionLabel="label"
                      placeholder="Select Image format"
                      onChange={(e) => setSelectedImageOption(e.value)}
                      className="destination-dropdown"
                    />
                    <img src="/arrow-down-img.svg" alt="arrow-down-icon" />
                  </div>
                 </div>)
                }
            {selectedDestination === "pdf" && (
              <div>
                <div className="print-setting-item">
                  <label className="print-label">{t("bulk-qr:format")}</label>
                  <div className="destination-item">
                    <Dropdown
                      value={selectedSize}
                      options={paperSizeOptions}
                      optionLabel="label"
                      placeholder="Select Paper Size"
                      onChange={(e) => setSelectedSize(e.value)}
                      className="destination-dropdown"
                      disabled={false}
                    />
                    <img src="/arrow-down-img.svg" alt="arrow-down-icon" />
                  </div>
                  <p className="format-msg">
                  {t("bulk-qr:format_msg")} 
                  </p>
                </div>
                <div className="print-setting-item">
                  <label className="print-label">{t("bulk-qr:qrs_per_page")}</label>
                  <div className="mt-2 print-mode qr-codes-input">
                    <InputNumber
                      value={qrCodesPerPage}
                      onChange={(e) => setQrCodesPerPage(Number(e.value))}
                      // min={1}
                      placeholder="QR Codes per page"
                      style={{ width: "20rem" }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          <div>
            <div className="flex gap-2 mt-4">
              <input type="checkbox" name="" id="" disabled />
              <p className="disabled-text">{t("bulk-qr:unprint_qr_text")}</p>
            </div>
            <div className="flex justify-content-between align-items-center  qr-header-container mt-6">
              <div className="flex gap-2 align-items-center">
                <img src="/info-circle-icon.svg" alt="info-circle-icon" />
                      <p className="qr-descpt-text">{qrCodeMessage}</p>
              </div>
              <div>
                <span className="qr-codes-count">{exportDataCount} </span>
                <span className="qr-code-heading">
                  {" "}
                  {t(exportDataCount > 1 ? "qr_codes" : "qr_code")}
                </span>
              </div>
            </div>
          </div>
          </>
        )}
        </Dialog>
      </>
    );
}

export default QrBulkDialog