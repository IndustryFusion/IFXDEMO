import React, { createContext, useMemo } from "react";
import { BaseTour, createUseTourHook } from "./ui-guide-base-design";
import { Step } from "react-joyride";

const TOUR_COOKIE_NAME = "update-plan";

const TourContext = createContext({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: "body",
    content: "Welcome! 👋\n\nHere you can see plans and addons.",
    placement: "center",
    disableBeacon: true,
    styles: {
      options: {
        width: 450,
      },
    },
  },
  {
    target: ".pricing-card-container",
    content: "Compare our different plans and select one that best suits your needs.",
    placement: "right",
  },
  {
    target: ".time_switch_wrapper",
    content: "Switch between Monthly and Yearly billing. Save more with yearly plans!",
    placement: "bottom",
  },
  {
    target: ".add-on-container",
    content: "Add extra features to your plan or addon.",
    placement: "top",
  },
  {
    target: ".time_switch_wrapper-addon",
    content: "Select and customize your add-ons here.",
    placement: "top",
  },
  {
    target: ".plan-summary-container",
    content: "Review your selected plan and add-ons before proceeding.",
    placement: "top",
  },
  {
    target: ".get-start-summary-btn",
    content: " When any new plan/addons added , the update button will enable automatically",
    placement: "bottom",
  },
  {
    target: "body",
    content: "You're all set! 🎉\n\nYou can modify your plan and add-ons anytime.\n\nNeed help? Contact our support team.",
    placement: "center",
    styles: {
      options: {
        width: 450,
      },
    },
  },
];

export const ChangePlanProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  const tourConfig = useMemo(
    () => ({
      cookieName: TOUR_COOKIE_NAME,
      spotlightClicks: true,
      showProgress: true,
      showSkipButton: true,
      disableOverlayClose: false,
      disableScrolling: false,
      styles: {
        options: {
          zIndex: 10000,
          primaryColor: "#2b2b2b",
        },
      },
      steps,
    }),
    []
  );

  return <BaseTour {...tourConfig}>{children}</BaseTour>;
});

export const useChangePlanTour = createUseTourHook(TourContext);
