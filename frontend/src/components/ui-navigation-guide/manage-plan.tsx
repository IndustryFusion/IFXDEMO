import React, {
  createContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { BaseTour, createUseTourHook } from "./ui-guide-base-design";
import { Step } from "react-joyride";

const TOUR_COOKIE_NAME = "manage-plans";

const TourContext = createContext({
  startTour: () => {},
  isRunning: false,
});

const baseSteps: Step[] = [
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
    content: "Add extra features to your plan.",
    placement: "top",
  },
  {
    target: ".time_switch_wrapper-addon",
    content: "Select and customize your add-ons here.",
    placement: "top",
  },
];

const conditionalSteps: Step[] = [
  {
    target: ".plan-summary-container",
    content: "Review your selected plan and add-ons before proceeding.",
    placement: "top",
  },
  {
    target: ".subscribe-card-btn",
    content: "Click here to change your current plan.",
    placement: "left",
  },
];

const finalStep: Step = {
  target: "body",
  content: "You're all set! 🎉\n\nYou can modify your plan and add-ons anytime.\n\nNeed help? Contact our support team.",
  placement: "center",
  styles: {
    options: {
      width: 450,
    },
  },
};

interface ManagePlansTourProviderProps {
  children: React.ReactNode;
  companySubscriptionStatus?: string; 
}

export const ManagePlansTourProvider: React.FC<ManagePlansTourProviderProps> = React.memo(
  ({ children, companySubscriptionStatus }) => {
    const [tourSteps, setTourSteps] = useState<Step[]>(baseSteps);
    const initializedRef = useRef(false);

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
      }),
      []
    );
    const buildTourSteps = useCallback(() => {
      if (initializedRef.current) return;

      setTimeout(() => {
        let newSteps = [...baseSteps];

        if (companySubscriptionStatus !== "live") {
          newSteps = [...newSteps, ...conditionalSteps];
        }

        newSteps.push(finalStep);

        setTourSteps((prevSteps) => {
          const isEqual = JSON.stringify(prevSteps) === JSON.stringify(newSteps);
          return isEqual ? prevSteps : newSteps;
        });

        initializedRef.current = true;
      }, 0);
    }, [companySubscriptionStatus]);

    useEffect(() => {
      buildTourSteps();
    }, [buildTourSteps]);

    const baseTourProps = useMemo(
      () => ({
        ...tourConfig,
        steps: tourSteps,
      }),
      [tourConfig, tourSteps]
    );

    return <BaseTour {...baseTourProps}>{children}</BaseTour>;
  }
);

export const useManagePlansTour = createUseTourHook(TourContext);
