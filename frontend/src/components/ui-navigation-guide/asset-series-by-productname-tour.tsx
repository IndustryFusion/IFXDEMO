import React, { createContext } from 'react';
import { BaseTour, createUseTourHook } from './ui-guide-base-design';
import { Step } from 'react-joyride';
import { useTranslation } from "next-i18next";
type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};
const TOUR_COOKIE_NAME = 'ifric_asset_series_tour_by_product_name';
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false
});

export const AssetSeriesDetailsNavigationTour: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => {
  const { t } = useTranslation("asset");

const steps: Step[] = [
  {
    target: 'body',
    content: t("tour.asset_series_details.welcome"),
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
    content: t("tour.asset_series_details.header"),
    placement: 'bottom'
  },
  {
    target: '.product_creation_details',
    content: t("tour.asset_series_details.creation_details"),
    placement: 'bottom'
  },
  {
    target: '.product_description',
    content: t("tour.asset_series_details.description"),
    placement: 'bottom'
  },
  {
    target: '.create_asset',
    content: t("tour.asset_series_details.create_asset"),
    placement: 'right',
  },
  {
    target: '.asset_table',
    content: t("tour.asset_series_details.table"),
  },
  {
    target: '.search-container',
    content: t("tour.asset_series_details.search"),
    placement: 'bottom'
  },
  {
    target: '.hover_state_group',
    content: t("tour.asset_series_details.columns"),
    placement: 'left'
  },
  {
    target: 'body',
    content: t("tour.asset_series_details.done"),
    placement: 'center',
    styles: {
      options: {
        width: 450
      }
    }
  }
];

  return (
  <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
    {children}
  </BaseTour>
 );
});

export const useAssetSeriesDetailsTour = createUseTourHook(TourContext);