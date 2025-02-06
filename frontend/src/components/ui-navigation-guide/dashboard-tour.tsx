import React, { createContext } from 'react';
import { Step } from 'react-joyride';
import { BaseDashboardTour,createUseTourHook } from './dashboard-tour-ui';
type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = 'dashboard';
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false
});


const steps: Step[] = [
  {
    target: 'body',
    content: 'Welcome to IFRIC Platform! 👋\n\nYour hub for Digital Product Passports and Industry 4.0 solutions.',
    placement: 'center',
    disableBeacon: true,
    styles: {
      options: {
        width: 450
      }
    }
  },
  {
    target: '.panel-container > :first-child',
    content: 'Each of these steps ensures a company is fully registered and able to utilize all platform features efficiently.',
    disableOverlay: false,
    disableScrollParentFix: true,
    floaterProps: {
      disableAnimation: true,
    }
  },
  {
    target: '.panel-container > :nth-child(2)',
    content: 'Here you find Step by step instruction to create Product Pass',
    disableOverlay: false,
    disableScrollParentFix: true,
    floaterProps: {
      disableAnimation: true,
    }
  },
  // Main Navigation Elements
  {
    target: '.sidebar_navlink:has(img[alt="dashboard_icon"])',
    content: 'Welcome to your Dashboard! Here you can monitor your assets, track progress, and access quick navigation features for efficient management.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[alt="certificate_icon"])',
    content: 'Access and manage all your digital certificates. Upload, view, and share certificates seamlessly.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[src="/sidebar/asset_series_icon.svg"])',
    content: 'Asset Series lets you create and manage groups of similar products. Perfect for organizing product lines and managing bulk assets.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[src="/sidebar/assets_icon.svg"])',
    content: 'Your Assets overview - Track individual products, manage their digital passports, and monitor their lifecycle.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[src="/sidebar/passcreator_icon.svg"])',
    content: 'Create new Digital Product Passes quickly and efficiently. Generate compliant passports with our step-by-step wizard.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[src="/sidebar/help_center_icon.svg"])',
    content: 'Visit our Help Center for guides, tutorials, and support documentation. Get answers to all your questions.',
    placement: 'right'
  },
  {
    target: '.sidebar_navlink:has(img[src="/sidebar/settings_icon.svg"])',
    content: 'Customize your experience, manage account preferences, and configure platform settings.',
    placement: 'right'
  },
  {
    target: '.nav-items',
    content: 'Access frequently used tools and features from this quick action bar for improved workflow.',
    placement: 'bottom'
  },
  {
    target: '.nav_icon_button:has(img[alt="cart-icon"])',
    content: 'On click of it plans page will open where user can subscribe and manage the existing plans',
    placement: 'bottom'
  },
  {
    target: '.nav_icon_button:has(img[alt="tag-icon"])', 
    content: 'Here you can view your current plan limits, usage, and upgrade options.',
  },
  {
    target: '.nav_icon_button:has(img[alt="info-icon"])',
    content: 'On click of it UI guide will start or will open for the page user is in',
    placement: 'bottom'
  },
  {
    target: '.nav_icon_button:has(img[alt="qr-icon"])',
    content: 'Create and manage QR codes for your products. Link physical items to their digital passports easily.',
    placement: 'bottom'
  },
  {
    target: '.nav_icon_button:has(img[alt="notification-icon"])',
    content: 'Stay informed with real-time notifications about your assets, certificates, and system updates.',
    placement: 'bottom'
  },
  {
    target: '.profile_menu_wrapper',
    content: 'Access your profile settings, manage preferences, and view account information.',
    placement: 'bottom'
  },
  {
    target: 'body',
    content: "You're all set! 🎉\n\nExplore the platform and reach out to our support team if you need any assistance.",
    placement: 'center',
    styles: {
      options: {
        width: 450
      }
    }
  }
];

export const TourProvider: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  return (
     <BaseDashboardTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
        {children}
     </BaseDashboardTour>
  );
});

export const useDashboardTour = createUseTourHook(TourContext);