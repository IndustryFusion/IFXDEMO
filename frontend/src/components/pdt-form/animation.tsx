import React from 'react';

export const AnimateOnShow: React.FC<{ show: boolean; children: React.ReactNode }> = ({ show, children }) => (
    <div className={`collapse-panel ${show ? 'expand' : 'collapse'}`}>
      {children}
    </div>
);