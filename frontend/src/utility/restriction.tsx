import { Tooltip } from "primereact/tooltip";
import { useTranslation } from "next-i18next";

export const customAccessTemplate = (label: string | JSX.Element, icon: JSX.Element, hasPermission: boolean) => {
    const { t } = useTranslation(["overview"]);
    return (item: any, options: any) =>{
    if (hasPermission) {
        return (
            <a href="#"  
            onClick={options.onClick}
            aria-hidden="true"
            style={{opacity: `${item.disabled ? '0.5' : '1'}`, cursor: `${item.disabled ? 'not-allowed' : 'pointer'}`}}
            className="p-menuitem-link" 
            data-pc-section="action">
            {icon}
            <span className="p-menuitem-text" data-pc-section="label">{label}</span>
            </a>
        );
    }

    return (
        <>
            <div className='view_tooltip' data-pr-tooltip={t("overview:no_permission")} data-pr-position="bottom">
            <a href="#" aria-hidden="true" className="p-menuitem-link p-disabled" data-pc-section="action">
                {icon}
                <span className="p-menuitem-text" data-pc-section="label">{label}</span>
            </a>
            </div>
            <Tooltip target='.view_tooltip' />
        </>
    );
   }
};

export const customDataTableTemplate = (option: any, handleAssetOptionSelect: any) => {
    const { t } = useTranslation(["overview"]);
    if(option.hasPermission) {
        return (
        <div className="custom-dropdown-item flex align-items-center" onClick={()=>handleAssetOptionSelect(option.value)}>
            <img src={option.image} 
            alt={option.label} className="dropdown-icon" />
            <span className="action-items-text">{option.label}</span>
        </div>
        )
    }
    return (
        <div className="custom-dropdown-item flex align-items-center view_tooltip disabled-option"
        data-pr-tooltip={t("overview:no_permission")}
        data-pr-position="bottom"
        >
            <img src={option.image} 
            alt={option.label} className="dropdown-icon" />
            <span className="action-items-text">{option.label}</span>
            <Tooltip target='.view_tooltip' />
        </div>
    );
};