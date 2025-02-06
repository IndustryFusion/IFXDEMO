import React, { createContext } from "react";
import { BaseCreateAssetTour, createUseTourHook } from "./create-asset-tour-ui";
import { Step } from "react-joyride";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = "create_asset_tour";
const CreateAssetTourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: "body",
    content:
      "Welcome to Asset Creation! 👋\n\nLet's walk you through the key components to help you create and manage assets efficiently.",
    placement: "center",
    disableBeacon: true,
    styles: { options: { width: 450 } },
  },
  {
    target: ".templates-tree-container",
    content:
      "Templates:\n\n• Templates are the foundation for assets.\n• We've automatically selected the first template for you.\n• Expand it to view Model Objects or select another template.",
    placement: "right",
    styles: { options: { width: 350 } },
  },
  {
    target: ".product_switch_group",
    content:
      "Draft Mode:\n\n• We've turned Draft Mode ON for you.\n• This saves your progress automatically as you work.\n• You can toggle it OFF if you prefer manual saving.",
    placement: "bottom",
    styles: { options: { width: 300 } },
  },
  {
    target: ".toggle-view-button",
    content:
      "Switch Views:\n\n• Click this button to toggle between Templates and Asset Drafts.\n• Try switching to Asset Drafts to see your saved work.",
    placement: "bottom",
    styles: { options: { width: 300 } },
  },
  {
    target: ".draft-list-container",
    content:
      "Drafts List:\n\n• Here are all your saved drafts.\n• Click any draft to continue editing.\n• You can create, edit, or delete drafts as needed.",
    placement: "right",
    styles: { options: { width: 350 } },
  },
  {
    target: ".context_menu_wrapper",
    content:
      "Context Menu:\n\n• Use this menu to add a new draft, update the current draft, or delete a draft.\n• Click to explore the options.",
    placement: "bottom",
    spotlightPadding: 10,
    styles: { options: { width: 350 } },
  },
    {
    target: ".submit-button-asset", 
    content:
      "Submit Button:\n\n• Click this button to create a new asset.\n• Make sure all required fields are filled before submitting.",
    placement: "top",
    spotlightPadding: 10,
    styles: { options: { width: 400 } },
  },
  {
    target: "body",
    content:
      "You're Ready! 🎉\n\nNow you can efficiently create assets using Templates and Drafts. If you need help, click the help icon anytime.",
    placement: "center",
    styles: { options: { width: 450 } },
  },
];

export const CreateAssetTour: React.FC<{ children: React.ReactNode }> = React.memo(({
  children,
}) => {
  return (
    <BaseCreateAssetTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseCreateAssetTour>
  );
});

export const useCreateAssetTour = createUseTourHook(CreateAssetTourContext);
