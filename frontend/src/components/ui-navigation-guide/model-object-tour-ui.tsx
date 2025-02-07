import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import Joyride, { CallBackProps, Step, STATUS } from "react-joyride";
import Cookies from "js-cookie";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

interface BaseCreateModelObjectTourProps {
  children: React.ReactNode;
  steps: Step[];
  cookieName: string;
}

export const tourStyles = {
  options: {
    primaryColor: "#1e90ff",
    zIndex: 10000,
    arrowColor: "#fff",
    backgroundColor: "#fff",
    textColor: "#333",
    overlayColor: "rgba(0, 0, 0, 0.5)",
  },
  tooltipContainer: {
    textAlign: "left",
    padding: "20px",
  },
  spotlight: {
    borderRadius: "18px",
  },
  buttonNext: {
    backgroundColor: "black",
    color: "white",
    padding: "8px 24px",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
  },
  buttonBack: {
    marginRight: 10,
    color: "black",
    padding: "8px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    backgroundColor: "#e8e8e8",
  },
  buttonSkip: {
    color: "#666",
    padding: "8px 16px",
    borderRadius: "18px",
    border: "none",
    cursor: "pointer",
    background: "transparent",
  },
};

export const createTourContext = () =>
  createContext<TourContextType>({
    startTour: () => {},
    isRunning: false,
  });

export const BaseCreateModelObjectTour: React.FC<BaseCreateModelObjectTourProps> = ({
  children,
  steps,
  cookieName,
}) => {
  const [run, setRun] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const hasStartedRef = useRef(false);
  const TourContext = createTourContext();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const initTour = () => {
      try {
        const hasSeenTour = Cookies.get(cookieName);
        const savedStep = Cookies.get(`${cookieName}`);

        if (!hasSeenTour && !hasStartedRef.current) {
          hasStartedRef.current = true;
          setRun(true);
          if (savedStep) {
            setCurrentStep(parseInt(savedStep, 10));
          }
        }
      } catch (error) {
        console.error("Tour initialization error:", error);
      }
    };

    initTour();
  }, [isClient, cookieName]);


const performAutoClick = (
  selector: string,
  retries = 10,
  delay = 300,
  additionalDelay = 300
) => {
  let attempts = 0;

  const interval = setInterval(() => {
    const element = document.querySelector(selector) as HTMLElement;

    if (element && element.offsetParent !== null) {
      setTimeout(() => {
        element.click();

        clearInterval(interval);
      }, additionalDelay); 
    } else if (++attempts >= retries) {
      console.warn(`Auto-click target not found or not visible for selector: ${selector}`);
      clearInterval(interval);
    }
  }, delay);
};

  useEffect(() => {
    if (currentStep === 3) {
    const retryToggleClick = (retries = 5, delay = 200) => {
        let attempts = 0;
        const interval = setInterval(() => {
        const toggleButton = document.querySelector(
            ".toggle-view-button-model"
        ) as HTMLElement;

        if (toggleButton) {
            toggleButton.click();
            clearInterval(interval);
        } else if (++attempts >= retries) {
            clearInterval(interval);
        }
        }, delay);
    };

    retryToggleClick();
    }
}, [currentStep]);

useEffect(() => {
  switch (currentStep) {
    case 1: // Auto-select template
      performAutoClick(".templates-tree-container .p-treenode-content");
      break;
    case 4: 
      setTimeout(() => {
        performAutoClick(".draft-list-container .draft-item", 10, 300, 500);
      }, 500); 
      break;
    default:
      break;
  }
}, [currentStep]);


  const startTour = () => {
    if (!isClient) return;
    hasStartedRef.current = false;
    Cookies.remove(cookieName);
    Cookies.remove(`${cookieName}`);
    setCurrentStep(0);
    setRun(true);
  };

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, action } = data;

    if (action === "prev" && currentStep > 0) {
      setCurrentStep((prev) => prev - 1); 
    }

    if (action === "next") {
      setCurrentStep((prev) => prev + 1); 
    }

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setRun(false);
      Cookies.set(cookieName, "completed");
    }
  };

  if (!isClient) return <>{children}</>;

  return (
    <TourContext.Provider value={{ startTour, isRunning: run }}>
      <Joyride
        steps={steps}
        run={run}
        stepIndex={currentStep}
        continuous
        showProgress
        showSkipButton
        hideCloseButton
        spotlightClicks
        disableScrolling={false}
        scrollToFirstStep
        styles={tourStyles}
        floaterProps={{ disableAnimation: true }}
        callback={handleJoyrideCallback}
        locale={{
          last: "Finish",
          skip: "Skip tour",
          next: "Next",
          back: "Back",
        }}
      />
      {children}
    </TourContext.Provider>
  );
};
export const createUseTourHook = (TourContext: React.Context<TourContextType>) =>
  () => useContext(TourContext);
