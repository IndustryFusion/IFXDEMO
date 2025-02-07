import React, { createContext, useContext } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';

const TOUR_COOKIE_NAME = 'qr-code-creator';
const TourContext = createContext<{ startTour: () => void; isRunning: boolean }>({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: '.ifric-id-container', 
    content: 'Enter the IFRIC ID here to fetch details about your asset and generate its QR code.',
    disableBeacon: true,
  },
  {
    target: '.qr-url-container', 
    content: 'Provide a custom URL to dynamically generate a QR code that links to this address.',
    

  },
  {
    target: '.style-preferences',
    content: 'Use this section to customize QR codes by modifying colors, styles, and markers.',

  },
  {
    target: '.custom-tabview',
    content: 'Switch between QR Code and Digital Pass views using these tabs.',

  },
  {
    target: '.qr-download-btn', 
    content: 'Use this button to download the current QR code to your device.',
    placement: 'bottom',
  },
  {
    target: 'body',
    content: 'That’s it! 🎉 Start creating and customizing your QR codes now.',
    placement: 'center',
  },
];


export const QrCreatorTourProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  return (
    <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseTour>
  );
});

export const useQrCreatorTour = createUseTourHook(TourContext);
