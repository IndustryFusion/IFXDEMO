import React, { createContext, useContext, useState, useEffect } from 'react';
import Joyride, { CallBackProps, Step, STATUS } from 'react-joyride';
import Cookies from 'js-cookie';

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

interface BaseTourProps {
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
const closeAllPanels = () => {
  const panels = document.querySelectorAll('.panel-container .p-panel-content');
  panels.forEach((panel) => {
    const headerIcon = panel.parentElement?.querySelector('.p-panel-header-icon');
    if (headerIcon instanceof HTMLElement && panel.parentElement?.querySelector('.p-panel-content')) {
      headerIcon.click();
    }
  });
};
const openPanelByIndex = (index: number) => {
  closeAllPanels();
  const panel = document.querySelector(`.panel-container > :nth-child(${index + 1}) .p-panel-header-icon`);
  if (panel instanceof HTMLElement && !document.querySelector(`.panel-container > :nth-child(${index + 1}) .p-panel-content`)) {
    panel.click();
  }
};
export const BaseDashboardTour: React.FC<BaseTourProps> = ({ children, steps, cookieName }) => {
  const [run, setRun] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const hasSeenTour = Cookies.get(cookieName);
    const savedStep = Cookies.get(`${cookieName}`);

    if (!hasSeenTour) {
      setRun(true);
      if (savedStep) {
        setCurrentStep(parseInt(savedStep, 10));
      }
    }
  }, [isClient, cookieName]);

    const handlePanelNavigation = (targetIndex: number) => {
        if (targetIndex === 1) {
            openPanelByIndex(0);
        } else if (targetIndex === 2) {
            openPanelByIndex(1);
        } else {
            closeAllPanels();
        }
  };
  const handleJoyrideCallback = (data: CallBackProps) => {
    const { action, index, type,status } = data;
    if (type === 'step:before') {
      let targetIndex = index;
      
      if (action === 'prev') {
        targetIndex = index - 1;
      } else if (action === 'next') {
        targetIndex = index + 1;
      }

      handlePanelNavigation(targetIndex);
    }

    if (action === 'prev' && currentStep > 0) {
      setCurrentStep(prev => {
        const newStep = prev - 1;
        if (isClient) {
          Cookies.set(`${cookieName}`, newStep.toString());
        }
        return newStep;
      });
    }

    if (action === 'next') {
      setCurrentStep(prev => {
        const newStep = prev + 1;
        if (isClient) {
          Cookies.set(`${cookieName}`, newStep.toString());
        }
        return newStep;
      });
    }

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      setRun(false);
      if (isClient) {
        Cookies.set(cookieName, 'completed', {
          path: '/',
          sameSite: 'strict',
        });
      }
    }
  };

  const TourContext = createContext<TourContextType>({
    startTour: () => {
      setCurrentStep(0);
      setRun(true);
      if (isClient) {
        Cookies.remove(cookieName);
        Cookies.remove(`${cookieName}`);
      }
    },
    isRunning: run
  });

  if (!isClient) return <>{children}</>;

  return (
    <TourContext.Provider value={{ startTour: () => setRun(true), isRunning: run }}>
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
        scrollToFirstStep={true}
        styles={tourStyles}
        callback={handleJoyrideCallback}
        locale={{
          last: 'Finish',
          skip: 'Skip tour',
          next: 'Next',
          back: 'Back'
        }}
      />
      {children}
    </TourContext.Provider>
  );
};

export const createUseTourHook = (TourContext: React.Context<TourContextType>) =>
  () => useContext(TourContext);