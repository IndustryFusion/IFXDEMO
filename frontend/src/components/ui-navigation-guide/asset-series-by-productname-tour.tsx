import React, { createContext } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';
type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};
const TOUR_COOKIE_NAME = 'ifric_asset_series_tour_by_product_name';
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false
});

const steps: Step[] = [

  {
    target: 'body',
    content: "Welcome to Asset Series Details! 👋\n\nLet's explore all the features available for managing your assets.",
    placement: 'center',
    disableBeacon: true,
    styles: {
      options: {
        width: 450
      }
    }
  },

  {
    target: '.second_header',
    content: 'Here you can view and manage your product details.',
    placement: 'bottom'
  },
  {
    target: '.product_creation_details',
    content: 'Track creation and modification details of your assets.',
    placement: 'bottom'
  },

  {
    target: '.product_description',
    content: 'View detailed statistics about your assets, product passes, and digital twins.',
    placement: 'bottom'
  },
  // Quick Create Section
  {
    target: '.create_asset',
    content: 'Quickly create new assets and manage resources.',
    placement: 'right'
  },
  // Asset Table Section
  {
    target: '.asset_table',
    content: 'View and manage all your assets in this table.',
  },
  {
    target: '.search-container',
    content: 'Search through your assets using names, serial numbers, or other details.',
    placement: 'bottom'
  },
  {
    target: '.hover_state_group',
    content: 'Manage table columns and customize your view.',
    placement: 'left'
  },
 
  {
    target: 'body',
    content: "You're all set to manage your Asset Series in detail! 🎉\n\nRemember, you can access these features anytime.",
    placement: 'center',
    styles: {
      options: {
        width: 450
      }
    }
  }
];

export const AssetSeriesDetailsNavigationTour: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => (
  <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
    {children}
  </BaseTour>
));

export const useAssetSeriesDetailsTour = createUseTourHook(TourContext);