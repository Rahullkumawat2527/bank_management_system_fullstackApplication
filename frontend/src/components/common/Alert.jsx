import React from 'react';

const styles = {
  error: 'bg-rose/10 text-rose border-rose/20',
  success: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
  info: 'bg-ink-900/5 text-ink-900 border-ink-900/10',
};

export default function Alert({ type = 'info', children }) {
  if (!children) return null;
  return (
    <div className={`rounded-md border px-3.5 py-2.5 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
