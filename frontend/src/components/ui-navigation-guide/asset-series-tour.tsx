import React, { createContext, useContext, useState, useEffect } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';
import { useTranslation } from "next-i18next";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = 'ifric_asset_series_tour';
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});
export const AssetSeriesNavigationTour: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  const { t } = useTranslation(['asset']);

const steps: Step[] = [
    {
    target: "body",
    content: t("tour.asset_series.welcome"),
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
    content: t("tour.asset_series.dashboard"),
    placement: 'bottom',
  },
  {
    target: '.add-asset-btn',
    content: t("tour.asset_series.create_series"),
    placement: 'left',
  },
  {
    target: '.asset-series-card',
    content: t("tour.asset_series.card_info"),
    placement: 'left',
  },
  {
    target: '.search-container',
    content: t("tour.asset_series.search"),
    placement: 'bottom',
  },
  {
    target: '.right-content',
    content: t("tour.asset_series.filter_sort"),
    placement: 'bottom',
  },
  {
    target: '.context-menu-icon-btn',
    content: t("tour.asset_series.context_menu"),
    placement: 'left',
  },
  {
    target: '.asset-series-create-card',
    content: t("tour.asset_series.create_card"),
  },
  {
    target: 'body',
    content: t("tour.asset_series.done"),
    placement: 'center',
    styles: {
      options: {
        width: 450,
      },
    },
  },
];

  return (
    <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
      {children}
    </BaseTour>
  );
});

export const useAssetSeriesTour = createUseTourHook(TourContext);