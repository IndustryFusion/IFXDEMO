import React from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import "../styles/dashboardpage.css";

const productData = [
    {
        name: "Brummbrumm 500",
        type: "Body Lotion",
        brand: "Le Voá",
        created: "10.12.2024 12:31",
        warning: true,
    },
    {
        name: "Brummbrumm 500 + Drill",
        type: "Body Lotion",
        brand: "Le Voá",
        created: "14.12.2024 16:29",
        warning: true,
    },
    {
        name: "Brummbrumm 500 + Laser Head",
        type: "Body Lotion",
        brand: "Le Voá",
        created: "14.12.2024 16:29",
        warning: false,
    },
];

const Datatable = () => {
    const nameBodyTemplate = (rowData: any) => (
        <div className="flex align-items-center gap-2">
            {rowData.warning ? (
                <img src="/warning.svg" alt="Warning" className="product-warning-icon" />
            ) : (
                <span style={{ width: "18px" }} /> 
            )}
            <img src="/product-img.svg" alt="Product" className="product-thumbnail" />
            <span>{rowData.name}</span>
        </div>
    );




    const brandTemplate = (rowData: any) => (
        <div className="flex align-items-center gap-2">
            <img src="brand-icon.svg" alt={rowData.brand} className="product-brand-icon" />
            <span className="product-brand-text">{rowData.brand}</span>
        </div>
    );


    const actionTemplate = () => <span>⋯</span>;

    return (
        <div className="dashboard-recent-products mt-5">
            <div className="flex justify-content-between align-items-center mb-3">
                <h3 className="dashboard-section-title">Recently added Product Models</h3>
                <a href="#" className="dashboard-link">
                    View all Process Data Twin &nbsp;→
                </a>
            </div>

            <DataTable value={productData} className="p-datatable-sm dashboard-product-table">
                <Column
                    header="Product Name"
                    body={nameBodyTemplate}
                    headerStyle={{ width: "26rem", paddingLeft: "3.2rem" }}
                    bodyStyle={{ paddingLeft: "1rem" }}
                />
                <Column
                    field="type"
                    header="Product Type"
                    headerStyle={{ width: "10rem", textAlign: "left" }}
                    bodyStyle={{ textAlign: "left" }}
                />
                <Column
                    body={brandTemplate}
                    header="Brand"
                    headerStyle={{ width: "10rem", textAlign: "left" }}
                    bodyStyle={{ textAlign: "left" }}
                />
                <Column
                    field="created"
                    header="Created"
                    headerStyle={{ width: "12rem", textAlign: "left" }}
                    bodyStyle={{ textAlign: "left" }}
                />
                <Column
                    body={actionTemplate}
                    header=""
                    style={{ width: "3rem", textAlign: "center" }}
                    bodyStyle={{ textAlign: "center" }}
                />
            </DataTable>

        </div>
    );
};

export default Datatable;
