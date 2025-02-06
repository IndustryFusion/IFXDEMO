import React, { createContext } from "react";
import { BaseAssetOverviewTour, createUseTourHook } from "./asset-overview-tour-ui";
import { Step } from "react-joyride";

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

const stepsWithNoAssets: Step[] = [
  {
    target: "body",
    content: `
      Welcome to the Asset Overview!
      - Here, you can view, manage, and interact with all your assets and models.
      - Let's take a quick tour to explore the key features.`,
    placement: "center",
    disableBeacon: true,
  },
  {
    target: ".asset-dynamic-table",
    content: `
      The Asset List displays:
      - A summary of all your existing assets.
      - Key information like asset name, status, creation date, and more.`,
    spotlightClicks: true,
  },
  {
    target: ".import-dropdown",
    content: `
      
      **ERP Mode**: Connect directly to your ERP system and import assets.
      **File Mode**: Import assets using Excel or CSV files.
      **Scanner Mode**: (Coming Soon) Use a scanner to add assets directly.`,
    spotlightClicks: true,
    placement: "left",
  },
  // {
  //   target: ".add-model",
  //   content: `
  //     Define new model templates for your assets:
  //     - Customize templates to fit different asset types.
  //     - Streamline the creation process by reusing templates.`,
  // },
  {
    target: ".create-asset-button",
    content: `Where user is routed to a form page used to create Asset` ,
    spotlightClicks: true,
    placement: "left",
  },
  {
    target: "body",
    content: `
      You're all set!
      - You can now view and manage assets in the Asset List.
      - Use the import modes or the "Create Asset" button to add new assets.
      Explore the system and make the most of your asset management!`,
    placement: "center",
  },
];

const stepsWithAssets: Step[] = [
  ...stepsWithNoAssets.slice(0, -1), 
  {
    target: ".p-datatable-thead th.p-selection-column .p-checkbox-input",
    content: `
      Now that you have assets, you can do bulk operations.
      For example, you can delete multiple assets at once.
    `,
  },
  {
    target: ".delete-checkbox-container",
    content: `
      Now that you have assets, you can do bulk operations.
      For example, you can delete multiple assets at once.
    `,
  },
  {
    target: ".download-asset-dropdown",
    content: `
      Next, you can also export assets (DPPs)
      or generate bulk QR codes for labeling.
    `,
  },
 {
  target: ".context-menu-icon-btn",
  content: `
     Edit , Delete , Clone of the asset and can view the Certificate of the asset.
  `,
  placement: "left",
  spotlightClicks: true,
},
  stepsWithNoAssets[stepsWithNoAssets.length - 1], 
];

export const AssetOverviewTour: React.FC<AssetOverviewTourProps> = React.memo(({ children , hasAssets  }) => {
  const chosenSteps = hasAssets ? stepsWithAssets : stepsWithNoAssets;
  return (
    <BaseAssetOverviewTour steps={chosenSteps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseAssetOverviewTour>
  );
});

export const useAssetOverviewTour = createUseTourHook(TourContext);