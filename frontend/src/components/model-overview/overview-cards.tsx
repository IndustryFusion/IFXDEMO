import "@/styles/asset-overview/overview-card.css";
import { useTranslation } from "next-i18next";
import { Tooltip } from "primereact/tooltip";

interface OverviewCardsProps{
    certifiedAssets ?:number,
    certifiedAssetsPercent ?:string,
    uncertifiedAssets ?:number,
    uncertifiedAssetsPercent ?:string,
    totalAssets ?: number,
    setActiveOverviewCard ?: (activeCard: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean }) => void;
    activeOverviewCard ?: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean };
}

const OverviewCards:React.FC<OverviewCardsProps> = (
    {
    certifiedAssets, 
    certifiedAssetsPercent, 
    uncertifiedAssets,
    uncertifiedAssetsPercent, 
    totalAssets,
    activeOverviewCard,
    setActiveOverviewCard
    }) => {

  const { t } = useTranslation(["overview", "placeholder", "series"]);
  return (
    <div className="overview-card-wrapper">
      <div className="overview-card-container">
        <div
          className={`overview-card ${activeOverviewCard?.allAssets ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: true, certifiedAssets: false, uncertifiedAssets: false })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
          </div>
          <h3 className="overview-card-heading">{t("series:card_text_1")}</h3>
          <p className="overview-card-sub-heading">{totalAssets} {t("series:second_head_text")}</p>
        </div>
        <div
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
        </div>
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