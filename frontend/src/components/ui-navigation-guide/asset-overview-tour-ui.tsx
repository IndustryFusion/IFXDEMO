import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import Joyride, { CallBackProps, Step, STATUS } from "react-joyride";
import Cookies from "js-cookie";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

interface BaseAssetOverviewTourProps {
  children: React.ReactNode;
  steps: Step[];
  cookieName: string;
}

export const tourStyles = {
  options: {
    primaryColor: "#1e90ff",
    zIndex: 99999,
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

export const BaseAssetOverviewTour: React.FC<BaseAssetOverviewTourProps> = ({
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

  const showImportDropdown = () => {
    const importButton = document.querySelector('.import-dropdown') as HTMLElement;
    if (importButton) {
      importButton.click();
      
      // Give time for the panel to be created in the DOM
      setTimeout(() => {
        const panel = document.querySelector('.p-dropdown-panel') as HTMLElement;
        if (panel) {
          // Apply styles to make it visible above everything
          panel.style.display = 'block';
          panel.style.visibility = 'visible';
          panel.style.opacity = '1';
          panel.style.position = 'fixed';  // Use fixed positioning
          panel.style.zIndex = '1000000';  // Very high z-index
          
          // Position it below the import button
          const buttonRect = importButton.getBoundingClientRect();
          panel.style.top = `${buttonRect.bottom + 5}px`;
          panel.style.left = `${buttonRect.left}px`;
          
          // Ensure the panel items are visible
          const items = panel.querySelectorAll('.p-dropdown-item');
          items.forEach((item: HTMLElement) => {
            item.style.display = 'block';
            item.style.visibility = 'visible';
          });
        }
      }, 100);
    }
  };

  const showCreateAssetDropdown = () => {
    const button = document.querySelector('.create-asset-button .custom-dropdown') as HTMLElement;
    if (button) {
      button.click();
      setTimeout(() => {
        const panel = document.querySelector('.custom-dropdown-panel') as HTMLElement;
        if (panel) {
          panel.style.display = 'block';
          panel.style.opacity = '1';
          panel.style.visibility = 'visible';
          panel.style.zIndex = '1000000';
        
          
        }
      }, 100);
    }
  };

  const hideAllDropdowns = () => {
    const panels = document.querySelectorAll('.p-dropdown-panel, .custom-dropdown-panel');
    panels.forEach((panel) => {
      (panel as HTMLElement).style.display = 'none';
    });
  };

  function openAndPositionContextMenu() {
    setTimeout(() => {
      const menuBtn = document.querySelector(".context-menu-icon-btn") as HTMLElement;
      if (menuBtn) {
        menuBtn.click();
        setTimeout(() => {
          const contextMenu = document.querySelector(".p-contextmenu") as HTMLElement;
          if (contextMenu) {
            contextMenu.style.zIndex = "999999";
            contextMenu.style.left = "auto";
            contextMenu.style.right = "20px";
            contextMenu.style.top = "400px";
          }
        }, 50);
      }
    }, 100);
  }

  function clickHeaderSelectAll() {
    setTimeout(() => {
      const headerCheckbox = document.querySelector(
        ".p-datatable-thead th.p-selection-column .p-checkbox-input"
      ) as HTMLInputElement | null;

      if (headerCheckbox && !headerCheckbox.checked) {
        headerCheckbox.click();
      }
    }, 100);
  }
  function clearAllCheckboxes() {
    setTimeout(() => {
      const headerCheckbox = document.querySelector(
        ".p-datatable-thead th.p-selection-column .p-checkbox-input"
      ) as HTMLInputElement | null;

      // If it's checked, click it to unselect all
      if (headerCheckbox && headerCheckbox.checked) {
        headerCheckbox.click();
      }
    }, 100);
  }

  useEffect(() => {
    // Handle automatic dropdown interactions based on current step
    hideAllDropdowns();  // Hide all dropdowns first
    
    if (currentStep === 2) { // Import dropdown step
      showImportDropdown();
    } else if (currentStep === 3) { // Create asset button step
      showCreateAssetDropdown();
    }
    if (currentStep === 4 && run) {
      clickHeaderSelectAll()
    }
    if (currentStep === 7 && run) {
      openAndPositionContextMenu()
    }
    if (currentStep === 8 && run) {
      clearAllCheckboxes();
    }
  }, [currentStep,run]);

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
      hideAllDropdowns();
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