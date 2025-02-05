import React, { createContext, useEffect, useState } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';

const TOUR_COOKIE_NAME = 'plan-limits';

const TourContext = createContext({
  startTour: () => {},
  isRunning: false
});


const baseSteps: Step[] = [
  {
    target: 'body',
    content: 'Welcome to Plan Limits! 👋\n\nHere you can monitor your subscription usage and manage your resource limits.',
    placement: 'center',
    disableBeacon: true,
    styles: {
      options: {
        width: 450
      }
    }
  },
  {
    target: '.plan_limits_card:nth-child(1)',
    content: 'Product Models shows your remaining available models.',
    placement: 'right'
  },
  {
    target: '.plan_limits_card:nth-child(2)',
    content: 'Company Certificate status displays your certification validity. Keep track of expiration dates and renewal requirements.',
    placement: 'left'
  },
  {
    target: '.plan_limits_card:nth-child(3)',
    content: 'Storage shows both base and addon storage limits.',
    placement: 'right'
  },
  {
    target: '.plan_limits_card:nth-child(4)',
    content: 'Product Certificates section displays:\n• Base certificates included in your plan\n• Additional certificates you can purchase as addons\n\nMonitor both limits to ensure continuous operation.',
    placement: 'left'
  }
];

// Conditional steps
const conditionalSteps: Step[] = [
  {
    target: '.manage-cert',
    content: 'Click here to manage your certificates and view details.',
    placement: 'left'
  },
  {
    target: '.buy-more-storage',
    content: 'Need more storage? Click here to purchase additional storage space.',
    placement: 'left'
  }
];

const finalStep: Step = {
  target: 'body',
  content: "You're all set! 🎉\n\nManage your resources efficiently and upgrade when needed to ensure uninterrupted service.\n\nNeed help? Contact our support team for assistance with purchases or upgrades.",
  placement: 'center',
  styles: {
    options: {
      width: 450
    }
  }
};

export const PlanLimitsTourProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
    const [tourSteps, setTourSteps] = useState<Step[]>([]);
    const buildTourSteps = () => {
        const steps = [...baseSteps];

        if (document.querySelector('.manage-cert')) {
        steps.push(conditionalSteps[0]);
        }

        if (document.querySelector('.buy-more-storage')) {
        steps.push(conditionalSteps[1]);
        }
        steps.push(finalStep);

        setTourSteps(steps);
    };

    useEffect(() => {
        buildTourSteps();
    }, []);

  return (
    <BaseTour steps={tourSteps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseTour>
  );
});

export const usePlanLimitsTour = createUseTourHook(TourContext);