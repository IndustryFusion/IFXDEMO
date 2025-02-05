import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const RefreshContext = createContext<{
  triggerRefresh: (delay?: number) => void;
}>(null!);

export const RefreshProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = useCallback((delay?: number) => {
    if (delay) {
      setTimeout(() => {
        setRefreshKey((prev) => prev + 1);
      }, delay);
    } else {
      setRefreshKey((prev) => prev + 1);
    }
  }, []);

  return (
    <RefreshContext.Provider value={{ triggerRefresh}}>
      <div key={refreshKey}>{children}</div>
    </RefreshContext.Provider>
  );
};

export const useRefreshContext = () => {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error('useRefreshContext must be used within a RefreshProvider');
  }
  return context;
};