
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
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
    primaryColor: '#1e90ff',
    zIndex: 10000,
    arrowColor: '#fff',
    backgroundColor: '#fff',
    textColor: '#333',
    overlayColor: 'rgba(0, 0, 0, 0.5)',
  },
  tooltipContainer: {
    textAlign: 'left',
    padding: '20px',
  },
  spotlight: {
    borderRadius: '18px',
  },
  buttonNext: {
    backgroundColor: 'black',
    color :"white",
    padding: '8px 24px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
  },
  buttonBack: {
    marginRight: 10,
    color: 'black',
    padding: '8px 24px',
    borderRadius: '10px',
    cursor: 'pointer',
    backgroundColor: '#e8e8e8'
  },
  buttonSkip: {
    color: '#666',
    padding: '8px 16px',
    borderRadius: '18px',
    border: 'none',
    cursor: 'pointer',
    background: 'transparent',
  },
};

export const createTourContext = () => createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});

export const BaseTour: React.FC<BaseTourProps> = ({ children, steps, cookieName }) => {
  const [run, setRun] = useState(false);
  const [isClient, setIsClient] = useState(false);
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
        
        if (!hasSeenTour && !hasStartedRef.current) {
          hasStartedRef.current = true;
          setRun(true);
        }
      } catch (error) {
        console.error('Tour initialization error:', error);
      }
    };

    initTour();
  }, [isClient, cookieName]);

  const startTour = () => {
    if (!isClient) return;
    hasStartedRef.current = false;
    Cookies.remove(cookieName);
    setRun(true);
  };

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;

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

  if (!isClient) return <>{children}</>;

  return (
    <TourContext.Provider value={{ startTour, isRunning: run }}>
      <Joyride
        steps={steps}
        run={run}
        continuous
        showProgress
        showSkipButton
        hideCloseButton
        spotlightClicks
        disableScrolling={false}
        scrollToFirstStep={true}
        styles={tourStyles}
        floaterProps={{
          disableAnimation: true,
        }}
        callback={handleJoyrideCallback}
        locale={{
          last: 'Finish',
          skip: 'Skip tour',
          next: 'Next',
          back: 'Back',
        }}
      />
      {children}
    </TourContext.Provider>
  );
};

export const createUseTourHook = (TourContext: React.Context<TourContextType>) =>
  () => useContext(TourContext);