import React from 'react';

export default function Card({ className = '', children }) {
  return (
    <div className={`rounded-lg border border-ink-950/10 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}
