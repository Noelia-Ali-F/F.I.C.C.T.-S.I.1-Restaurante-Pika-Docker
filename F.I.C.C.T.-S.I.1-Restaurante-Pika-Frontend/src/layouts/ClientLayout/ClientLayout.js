import React from 'react';
import './ClientLayout.scss';

export function ClientLayout({ children }) {
  return (
    <div className="layout">
      {children}
    </div>
  );
}
