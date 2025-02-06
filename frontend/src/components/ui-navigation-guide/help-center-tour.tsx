import React, { createContext, useContext } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';

const TOUR_COOKIE_NAME = 'help-center-tour';
const TourContext = createContext<{ startTour: () => void; isRunning: boolean }>({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: "body",
    content: 'Welcome to the Help Center! Here, you can raise and manage issue tickets.',
    disableBeacon: true,
    placement: 'center',
  },
 {
    target: '.issue-title',
    content: 'This is the **Issue Title** field. Use it to specify the title of the issue or task you want to raise.',
    placement: 'top',
  },
  {
    target: '.issue-type',
    content: 'The **Issue Type** field allows you to categorize the type of issue, such as Bug, Feature, or Task.',
    placement: 'top',
  },
  {
    target: '.issue-parent',
    content: 'The **Parent** dropdown lets you choose the context or module the issue belongs to, such as IFRIC Dashboard or DPP Creator.',
    placement: 'top',
  },
  {
    target: '.issue-priority',
    content: 'The **Priority** dropdown helps you set the urgency of the issue. Options include Normal, Moderate, or High.',
    placement: 'top',
  },
  {
    target: '.issue-description',
    content: 'Use the **Description** editor to provide detailed information about the issue. This helps the team understand and resolve it effectively.',
    placement: 'top',
  },
  {
    target: '.issue-save',
    content: 'Click the **Save** button to save your progress before creating the ticket.',
    placement: 'top',
  },
  {
    target: '.issue-create',
    content: 'Finally, click the **Create Ticket** button to submit your issue.',
    placement: 'top',
  },
  {
    target: '.issue-ticekt-icon',
    content: 'Click the **Tickets** button to view all the tickets you’ve created, including the one you just submitted.',
    placement: 'top',
  },
];

export const HelpCenterTourProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  return (
    <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseTour>
  );
});

export const useHelpCenterTour = createUseTourHook(TourContext);
