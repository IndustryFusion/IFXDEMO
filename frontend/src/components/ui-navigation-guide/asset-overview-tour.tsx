import React, { createContext } from "react";
import { BaseAssetOverviewTour, createUseTourHook } from "./asset-overview-tour-ui";
import { Step } from "react-joyride";
import { useTranslation } from "next-i18next";

type AssetOverviewTourProps = {
  children: React.ReactNode;
  hasAssets: boolean; 
};
type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = "asset_overview_tour";
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});

export const AssetOverviewTour: React.FC<AssetOverviewTourProps> = React.memo(
  ({ children, hasAssets }) => {
    const { t } = useTranslation("asset");

    const stepsWithNoAssets: Step[] = [
      {
        target: "body",
        content: t("tour.asset_overview.welcome"),
        placement: "center",
        disableBeacon: true,
      },
      {
        target: ".asset-dynamic-table",
        content: t("tour.asset_overview.asset_list"),
        spotlightClicks: true,
      },
      {
        target: ".import-dropdown",
        content: t("tour.asset_overview.import_modes"),
        spotlightClicks: true,
        placement: "left",
      },
      {
        target: ".create-asset-button",
        content: t("tour.asset_overview.create_asset"),
        spotlightClicks: true,
        placement: "left",
      },
      {
        target: "body",
        content: t("tour.asset_overview.done"),
        placement: "center",
      },
    ];

    const stepsWithAssets: Step[] = [
      ...stepsWithNoAssets.slice(0, -1),
      {
        target: ".p-datatable-thead th.p-selection-column .p-checkbox-input",
        content: t("tour.asset_overview.bulk_operations"),
      },
      {
        target: ".delete-checkbox-container",
        content: t("tour.asset_overview.bulk_operations"),
      },
      {
        target: ".download-asset-dropdown",
        content: t("tour.asset_overview.export_assets"),
      },
      {
        target: ".context-menu-icon-btn",
        content: t("tour.asset_overview.context_menu"),
        placement: "left",
        spotlightClicks: true,
      },
      stepsWithNoAssets[stepsWithNoAssets.length - 1],
    ];

    const chosenSteps = hasAssets ? stepsWithAssets : stepsWithNoAssets;

    return (
      <BaseAssetOverviewTour steps={chosenSteps} cookieName={TOUR_COOKIE_NAME}>
        {children}
      </BaseAssetOverviewTour>
    );
  }
);

export const useAssetOverviewTour = createUseTourHook(TourContext);
