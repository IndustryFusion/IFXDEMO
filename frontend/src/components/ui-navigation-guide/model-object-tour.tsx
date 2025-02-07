import React, { createContext, useContext } from "react";
import { BaseCreateModelObjectTour, createUseTourHook } from "./model-object-tour-ui";
import { Step } from "react-joyride";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};


const CreateModelObjectTourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});


const TOUR_COOKIE_NAME = "create_model_object_tour";


const steps: Step[] = [
  {
    target: "body",
    content:
      "Welcome to Model Object Creation! 👋\n\nLet's walk you through the key components to help you create and manage model objects efficiently.",
    placement: "center",
    disableBeacon: true,
    styles: { options: { width: 450 } },
  },
  {
    target: ".templates-tree-container",
    content:
      "Templates:\n\n• Templates are the foundation for model objects.\n• We've automatically selected the first template for you.\n• Expand it to view available model objects or select another template.",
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
    target: ".toggle-view-button-model",
    content:
      "Draft Mode:\n\n• We've turned Draft Mode ON for you.\n• This saves your progress automatically as you work.\n• You can toggle it OFF if you prefer manual saving.",
    placement: "bottom",
  },
  {
    target: ".draft-list-container",
     content:
      "Drafts List:\n\n• Here are all your saved drafts.\n• Click any draft to continue editing.\n• You can create, edit, or delete drafts as needed.",
    placement: "right",
    styles: { options: { width: 300 } },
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
    target: ".submit-button",
    content:
      "Submit Button:\n\n• Click this button to create a new model object.\n• Make sure all required fields are filled before submitting.",
    placement: "top",
    spotlightPadding: 10,
    styles: { options: { width: 400 } },
  },
  {
    target: "body",
    content:
      "You're Ready! 🎉\n\nNow you can efficiently create model objects using Templates and Drafts. If you need help, click the help icon anytime.",
    placement: "center",
    styles: { options: { width: 450 } },
  },
];


export const CreateModelObjectTour: React.FC<{ children: React.ReactNode }> = React.memo(({
  children,
}) => {
  return (
    <BaseCreateModelObjectTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseCreateModelObjectTour>
  );
});


export const useCreateModelObjectTour = createUseTourHook(CreateModelObjectTourContext);
