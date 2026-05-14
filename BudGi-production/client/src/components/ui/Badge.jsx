import './ui.css';

export default function Badge({ children, variant = 'neutral', icon, className = '' }) {
  const cls = ['badge', `badge-${variant}`, className].filter(Boolean).join(' ');
  return (
    <span className={cls}>
      {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </span>
  );
}
