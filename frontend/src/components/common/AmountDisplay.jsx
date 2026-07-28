import React from 'react';

/**
 * Signature element: financial figures always render in tabular-width
 * monospace so digits align like a real ledger, regardless of context.
 */
export default function AmountDisplay({ value, size = 'base', className = '' }) {
  const sizes = {
    sm: 'text-sm',
    base: 'text-base',
    lg: 'text-2xl',
    xl: 'text-4xl',
  };
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value ?? 0);

  return (
    <span className={`font-mono tabular-nums ${sizes[size]} ${className}`}>
      {formatted}
    </span>
  );
}
