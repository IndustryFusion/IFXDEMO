import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import Joyride, { CallBackProps, Step, STATUS } from "react-joyride";
import Cookies from "js-cookie";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

interface BaseCreateAssetTourProps {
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

export const BaseCreateAssetTour: React.FC<BaseCreateAssetTourProps> = ({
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

  // Auto-select the first template on Step 2
  useEffect(() => {
    if (currentStep === 1) {
      const selectAndExpandModelObject = (retries = 5, delay = 200) => {
        let attempts = 0;
        const interval = setInterval(() => {
          const firstNode = document.querySelector(
            ".templates-tree-container .p-treenode"
          ) as HTMLElement;

          if (!firstNode) {
            if (++attempts >= retries) {
              clearInterval(interval);
            }
            return;
          }
          const togglerButton = firstNode.querySelector(
            ".p-tree-toggler"
          ) as HTMLElement;

          if (togglerButton) {
            togglerButton.click();
          }
          setTimeout(() => {
            const firstChildNode = firstNode.querySelector(
              ".p-treenode-children .p-treenode-content"
            ) as HTMLElement;

            if (firstChildNode) {
              firstChildNode.click();
            } else {
              const topLevelContent = firstNode.querySelector(
                ".p-treenode-content"
              ) as HTMLElement;
              topLevelContent?.click();
            }

            clearInterval(interval); 
          }, 150); 
        }, delay);
      };

      selectAndExpandModelObject();
    }
  }, [currentStep]);

  // Auto-toggle the Template/Draft button on Step 4
    useEffect(() => {
        if (currentStep === 3) {
        const retryToggleClick = (retries = 5, delay = 200) => {
            let attempts = 0;
            const interval = setInterval(() => {
            const toggleButton = document.querySelector(
                ".toggle-view-button"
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

  // Auto-select a draft if drafts are available
    useEffect(() => {
        if (currentStep === 4) {
        const retryDraftSelection = (retries = 5, delay = 200) => {
            let attempts = 0;
            const interval = setInterval(() => {
            const firstDraft = document.querySelector(
                ".draft-list-container .draft-item"
            ) as HTMLElement;

            if (firstDraft) {
                firstDraft.click();
                clearInterval(interval);
            } else if (++attempts >= retries) {
                clearInterval(interval);
            }
            }, delay);
        };

        retryDraftSelection();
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
