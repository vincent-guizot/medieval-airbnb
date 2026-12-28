const TONES = {
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  destructive: 'bg-destructive text-destructive-foreground',
  accent: 'bg-accent text-accent-foreground',
  neutral: 'bg-secondary text-secondary-foreground',
};

export function toneForStatus(status) {
  const s = String(status || '').toLowerCase();
  if (['active', 'confirmed', 'accepted', 'verified', 'completed', 'up', 'connected'].includes(s)) {
    return 'success';
  }
  if (['upcoming', 'staying now', 'pending', 'draft'].includes(s)) {
    return 'warning';
  }
  if (['cancelled', 'declined', 'revoked', 'suspended', 'inactive', 'down', 'disconnected'].includes(s)) {
    return 'destructive';
  }
  return 'neutral';
}

export function Badge({ tone = 'neutral', status, className = '', children }) {
  const resolved = status ? toneForStatus(status) : tone;
  const classes = TONES[resolved] || TONES.neutral;
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${classes} ${className}`}
    >
      {children ?? status}
    </span>
  );
}
