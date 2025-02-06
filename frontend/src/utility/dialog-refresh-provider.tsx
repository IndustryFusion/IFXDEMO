import React, { createContext, useCallback, useContext, useState } from "react";

interface DialogRefreshContextProps {
  triggerDialogRefresh: (delay?: number) => void;
}

const DialogRefreshContext = createContext<DialogRefreshContextProps>(null!);

export const DialogRefreshProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [refreshCount, setRefreshCount] = useState(0);

  const triggerDialogRefresh = useCallback((delay?: number) => {
    if (delay) {
      setTimeout(() => setRefreshCount((prev) => prev + 1), delay);
    } else {
      setRefreshCount((prev) => prev + 1);
    }
  }, []);

  return (
    <DialogRefreshContext.Provider value={{ triggerDialogRefresh }}>
      {children}
    </DialogRefreshContext.Provider>
  );
};

export const useDialogRefreshContext = () => {
  const ctx = useContext(DialogRefreshContext);
  if (!ctx) {
    throw new Error("useDialogRefreshContext must be used within a DialogRefreshProvider");
  }
  return ctx;
};
