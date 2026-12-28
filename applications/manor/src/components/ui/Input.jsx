'use client';

export function Input({ label, id, error = '', className = '', ...props }) {
  const fieldId = id || props.name;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label ? (
        <label htmlFor={fieldId} className="text-sm font-semibold text-foreground">
          {label}
        </label>
      ) : null}
      <input
        id={fieldId}
        className="min-h-11 w-full rounded-xl border border-control-border bg-surface px-3.5 py-2 text-sm text-foreground placeholder:text-muted"
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
