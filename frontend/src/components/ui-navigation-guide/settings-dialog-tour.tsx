import React, { createContext } from "react";
import { BaseTour, createUseTourHook } from "./ui-guide-base-design";
import { Step } from "react-joyride";

type TourContextType = {
  startTour: () => void;
  isRunning: boolean;
};

const TOUR_COOKIE_NAME = "settings_sidebar_tour";
const TourContext = createContext<TourContextType>({
  startTour: () => {},
  isRunning: false,
});

const steps: Step[] = [
  {
    target: "body",
    content: "Welcome to the Settings section! Let's explore the available options.",
    placement: "center",
    disableBeacon: true,
  },
  // Personal Settings
  {
    target: ".second-item:nth-child(2) .nav-list li:first-child",
    content: "Profile: Manage your personal information and preferences.",
    placement: "right"
  },
  // Company Settings
  {
    target: ".second-item:nth-child(3) .nav-list li:first-child",
    content: "Company: Configure your company profile and details.",
    placement: "right"
  },
  {
    target: ".second-item:nth-child(3) .nav-list li:nth-child(2)",
    content: "Plans: View and manage your subscription plans.",
    placement: "right"
  },
  {
    target: ".second-item:nth-child(3) .nav-list li:nth-child(3)",
    content: "Billing: Handle your billing information and payments.",
    placement: "right"
  },
  {
    target: ".second-item:nth-child(3) .nav-list li:nth-child(4)",
    content: "Certificates: Manage your company's certifications.",
    placement: "right"
  },
   {
    target: ".verification-section",
    content: "Verification: Submit the documents here to get verified",
    placement: "right"
  },
  // Admin Settings
  {
    target: ".second-item:nth-child(4) .nav-list li:first-child",
    content: "User Management: Add and manage users in your organization.",
    placement: "right"
  },
  {
    target: ".second-item:nth-child(4) .nav-list li:nth-child(2)",
    content: "Access Groups: Configure user roles and permissions.",
    placement: "right"
  },
  // DPP Creator Settings
  {
    target: ".second-item:nth-child(5) .nav-list li:first-child",
    content: "ERP Settings: Configure your ERP integration settings.",
    placement: "right"
  },
  {
    target: ".second-item:nth-child(5) .nav-list li:nth-child(2)",
    content: "Sync History: View your data synchronization history.",
    placement: "right"
  },
  {
    target: "body",
    content: "You're all set! You can now navigate through all settings sections.",
    placement: "center",
  }
];

export const SettingsSidebarTour: React.FC<{ children: React.ReactNode }> = React.memo(({ children }) => (
  <BaseTour steps={steps} cookieName={TOUR_COOKIE_NAME}>
    {children}
  </BaseTour>
));

export const useSettingsSidebarTour = createUseTourHook(TourContext);