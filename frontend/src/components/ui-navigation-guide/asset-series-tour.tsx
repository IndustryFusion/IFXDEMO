import React, { createContext, useContext, useState, useEffect } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = 'ifric_asset_series_tour';
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: 'body',
    content: "Welcome to Asset Series! 👋\n\nYour central hub for managing product groups and series. Let's explore how to efficiently organize and manage your digital assets.",
    placement: 'center',
    disableBeacon: true,
    styles: {
      options: {
        width: 450,
      },
    },
  },
  {
    target: '.asset-header',
    content: "This is your Asset Series dashboard. Track the total number of series, switch between active and draft modes, and get a quick overview of your product organization.",
    placement: 'bottom',
  },
  {
    target: '.add-asset-btn',
    content: 'Start creating new Asset Series here. Group similar products, define common properties, and streamline your asset management workflow.',
    placement: 'left',
  },
  {
    target: '.asset-series-card',
    content: 'Each card represents an Asset Series containing:\n• Product details and manufacturer info\n• Progress tracking for Digital Product Passes\n• Digital Twin implementation status\n• Total assets count and statistics',
    placement: 'left',
  },
  {
    target: '.search-container',
    content: 'Search across all your Asset Series by name, type, manufacturer, or any relevant property to quickly find what you need.',
    placement: 'bottom',
  },
  {
    target: '.right-content',
    content: 'Customize your view with powerful filtering and sorting tools:\n• Group by product type or manufacturer\n• Sort by creation date or name\n• Filter by completion status',
    placement: 'bottom',
  },
  {
    target: '.context-menu-icon-btn',
    content: 'Manage your Asset Series with quick actions:\n• Edit series properties\n• Clone for similar products\n• Delete outdated series\n• Access detailed settings',
    placement: 'left',
  },
  {
    target: '.asset-series-create-card',
    content: 'Create a new Asset Series in two ways:\n• Start from scratch with a blank template\n• Clone an existing series for similar products',
  },
  {
    target: 'body',
    content: "You're all set to manage your Asset Series! 🎉\n\nPro Tips:\n• Use groups for better organization\n• Keep your series up to date\n• Monitor progress with statistics\n\nNeed help? Access the help center anytime!",
    placement: 'center',
    styles: {
      options: {
        width: 450,
      },
    },
  },
];

export const AssetSeriesNavigationTour: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => (
  <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
    {children}
  </BaseTour>
));

export const useAssetSeriesTour = createUseTourHook(TourContext);