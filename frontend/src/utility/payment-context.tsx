// PaymentContext.tsx
import React, { createContext, useContext, useState } from 'react';

const PaymentContext = createContext({
  isPaymentTabOpened: false,
  setPaymentTabOpened: (value: boolean) => {},
});

export const PaymentProvider = ({ children }) => {
  const [isPaymentTabOpened, setPaymentTabOpened] = useState(false);

  return (
    <PaymentContext.Provider value={{ isPaymentTabOpened, setPaymentTabOpened }}>
      {children}
    </PaymentContext.Provider>
  );
};

export const usePaymentContext = () => useContext(PaymentContext);