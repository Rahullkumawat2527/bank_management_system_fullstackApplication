import React from 'react';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-900/60">
          {label}
        </span>
      )}
      <input
        className={`w-full rounded-md border border-ink-950/15 bg-white px-3.5 py-2.5 text-sm text-ink-950
                    placeholder:text-ink-950/30 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500
                    ${error ? 'border-rose' : ''} ${className}`}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-rose">{error}</span>}
    </label>
  );
}
