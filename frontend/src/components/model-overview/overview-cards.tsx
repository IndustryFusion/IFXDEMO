import "@/styles/asset-overview/overview-card.css";
import { useTranslation } from "next-i18next";
import { Tooltip } from "primereact/tooltip";

interface OverviewCardsProps{
    certifiedAssets ?:number,
    certifiedAssetsPercent ?:string,
    uncertifiedAssets ?:number,
    uncertifiedAssetsPercent ?:string,
    totalAssets ?: number,
    pdtAssets?: number,
    dppAssets?: number,
    bothAssets?: number,
    setActiveOverviewCard ?: (activeCard: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean; isDPP: boolean; isPDT: boolean }) => void;
    activeOverviewCard ?: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean;  isDPP: boolean; isPDT: boolean};
}

const OverviewCards:React.FC<OverviewCardsProps> = (
    {
    certifiedAssets, 
    certifiedAssetsPercent, 
    uncertifiedAssets,
    uncertifiedAssetsPercent, 
    totalAssets,
    activeOverviewCard,
    setActiveOverviewCard,
    pdtAssets,
    dppAssets,
    bothAssets
    }) => {

  const { t } = useTranslation(["overview", "placeholder", "series"]);
  return (
    <div className="overview-card-wrapper">
      <div className="overview-card-container" style={{gridTemplateColumns: 'repeat(4, 1fr)'}}>
        <div
          className={`overview-card ${activeOverviewCard?.allAssets ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: true, certifiedAssets: false, uncertifiedAssets: false, isPDT: false, isDPP: false })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_1")}</h3>
          <p className="overview-card-sub-heading">{totalAssets} {t("series:second_head_text")}</p>
        </div>
        <div
          className={`overview-card ${(activeOverviewCard?.isPDT && !activeOverviewCard?.isDPP) ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: false , isPDT: true, isDPP: false})}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
          </div>
            <h3 className="ifx-pdt-flag" style={{marginTop: '12px', marginBottom: '14px'}}><span className="flag-text">PDT</span></h3>
          <p className="overview-card-sub-heading">{pdtAssets} {t("series:second_head_text")}</p>
        </div>
        <div
          className={`overview-card ${(!activeOverviewCard?.isPDT && activeOverviewCard?.isDPP) ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: false , isPDT: false, isDPP: true})}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
          </div>
            <h3 className="ifx-dpp-flag" style={{marginTop: '12px', marginBottom: '14px'}}><span className="flag-text">DPP</span></h3>
          <p className="overview-card-sub-heading">{dppAssets} {t("series:second_head_text")}</p>
        </div>
        <div
          className={`overview-card ${(activeOverviewCard?.isPDT && activeOverviewCard?.isDPP)  ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: false , isPDT: true, isDPP: true})}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
          </div>
            <h3 className="flex align-items-center gap-2" style={{marginTop: '12px', marginBottom: '14px'}}>
              <div className="ifx-pdt-flag"><span className="flag-text">PDT</span></div>
              <div className="ifx-dpp-flag"><span className="flag-text">DPP</span></div>
              </h3>
          <p className="overview-card-sub-heading">{bothAssets} {t("series:second_head_text")}</p>
        </div>
        {/* <div
          className={`overview-card`}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/my_products.svg" width={24} height={24} alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_21")}</h3>
          <p className="overview-card-sub-heading">0 {t("series:second_head_text")}</p>
        </div>
        <div
          className={`overview-card`}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/external_products.svg" width={24} height={24} alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_31")}</h3>
          <p className="overview-card-sub-heading">0 {t("series:second_head_text")}</p>
        </div> */}
        {/* <div className='overview-card disable-overview-card auto-cert-on'
          data-pr-tooltip={t("series:next_release")} data-pr-position="top"
        >
          <Tooltip target=".auto-cert-on" />
          <div className="flex justify-content-between">
            <img src="/overview-cards/certification-on.svg" alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_2")}</h3>
          <p className="overview-card-sub-heading">0 {t("series:second_head_text")}</p>
        </div> */}
        {/* <div className='overview-card disable-overview-card auto-cert-off'
          data-pr-tooltip={t("series:next_release")} data-pr-position="top"
        >
          <Tooltip target=".auto-cert-off" />
          <div className="flex justify-content-between">
            <img src="/overview-cards/certification-off.svg" alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_3")}</h3>
          <p className="overview-card-sub-heading">0 {t("series:second_head_text")}</p>
        </div> */}
      </div>
    </div>
  )
}

export default OverviewCards;