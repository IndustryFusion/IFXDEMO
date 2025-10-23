import "@/styles/asset-overview/overview-card.css";
import { useTranslation } from "next-i18next";

interface OverviewCardsProps {
  certifiedAssets?: number,
  certifiedAssetsPercent?: string,
  uncertifiedAssets?: number,
  uncertifiedAssetsPercent?: string,
  internalAssets?: number,
  externalAssets?: number,
  totalAssets?: number,
  setActiveOverviewCard?: (activeCard: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean, assetTag: "Internal" | "External" | null }) => void;
  activeOverviewCard?: { allAssets: boolean; certifiedAssets: boolean; uncertifiedAssets: boolean; assetTag: "Internal" | "External" | null };
}

const OverviewCards: React.FC<OverviewCardsProps> = (
  {
    certifiedAssets,
    certifiedAssetsPercent,
    uncertifiedAssets,
    uncertifiedAssetsPercent,
    totalAssets,
    activeOverviewCard,
    internalAssets,
    externalAssets,
    setActiveOverviewCard
  }) => {

  const { t } = useTranslation(["overview"]);

  return (
    <div className="overview-card-wrapper">
      <div className="overview-card-container">
        <div
          className={`overview-card ${activeOverviewCard?.allAssets ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: true, certifiedAssets: false, uncertifiedAssets: false, assetTag: null })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/all-products.svg" width={24} height={24} alt="all-products" />
            <p></p>
          </div>
          <h3 className="overview-card-heading">{t("overview:card_text_1")}</h3>
          <p className="overview-card-sub-heading">{totalAssets} {t("overview:second_header_text")}</p>
        </div>
        {/* <div
          className={`overview-card ${activeOverviewCard?.certifiedAssets ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: true, uncertifiedAssets: false })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/certified.svg" alt="all-products" />
            <p className="overview-card-value">{certifiedAssetsPercent}%</p>
          </div>
          <h3 className="overview-card-heading">{t("overview:card_text_2")}</h3>
          <p className="overview-card-sub-heading">{certifiedAssets} {t("overview:second_header_text")}</p>
        </div>
        <div
          className={`overview-card ${activeOverviewCard?.uncertifiedAssets ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: true })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/uncertified.svg" alt="all-products" />
            <p className="overview-card-value">{uncertifiedAssetsPercent}%</p>
          </div>
          <h3 className="overview-card-heading">{t("overview:card_text_3")}</h3>
          <p className="overview-card-sub-heading">{uncertifiedAssets} {t("overview:second_header_text")}</p>
        </div> */}
        <div
          className={`overview-card ${activeOverviewCard?.assetTag === "Internal" ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: false, assetTag: "Internal" })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/my_products.svg" alt="all-products" />
            {/* <p className="overview-card-value">{certifiedAssetsPercent}%</p> */}
          </div>
          <h3 className="overview-card-heading">{t("overview:card_text_21")}</h3>
          <p className="overview-card-sub-heading">{internalAssets} {t("overview:second_header_text")}</p>
        </div>
        <div
          className={`overview-card ${activeOverviewCard?.assetTag=== "External" ? "overview-card-active" : ""}`}
          onClick={() => setActiveOverviewCard({ allAssets: false, certifiedAssets: false, uncertifiedAssets: false, assetTag: "External" })}
        >
          <div className="flex justify-content-between">
            <img src="/overview-cards/external_products.svg" alt="all-products" />
            {/* <p className="overview-card-value">{uncertifiedAssetsPercent}%</p> */}
          </div>
          <h3 className="overview-card-heading">{t("overview:card_text_31")}</h3>
          <p className="overview-card-sub-heading">{externalAssets} {t("overview:second_header_text")}</p>
        </div>
      </div>
    </div>
  )
}

export default OverviewCards;