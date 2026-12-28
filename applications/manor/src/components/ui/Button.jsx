'use client';

const VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover border-transparent',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover border-border',
  accent: 'bg-accent text-accent-foreground hover:bg-accent-hover border-transparent',
  destructive:
    'bg-destructive text-destructive-foreground hover:bg-destructive-hover border-transparent',
  outline: 'bg-surface text-foreground hover:bg-secondary-light border-border',
};

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const variantClasses = VARIANTS[variant] || VARIANTS.primary;
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
