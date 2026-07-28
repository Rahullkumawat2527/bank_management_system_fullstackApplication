import React from 'react';

const variants = {
  primary: 'bg-teal-600 text-cream hover:bg-teal-500',
  ghost: 'bg-transparent text-ink-900 hover:bg-ink-950/5 border border-ink-950/15',
  danger: 'bg-rose text-cream hover:opacity-90',
};

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium
                  transition-colors disabled:opacity-40 disabled:cursor-not-allowed
                  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500
                  ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
