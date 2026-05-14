import './ui.css';

export default function Input({
  label,
  error,
  icon,
  iconRight,
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <div className="input-wrapper">
      {label && <label className="input-label">{label}</label>}
      <div className={`input-with-icon`}>
        {icon && <span className="input-icon input-icon-left" style={{ width: 16, height: 16 }}>{icon}</span>}
        <input
          className={[
            'input-field',
            `input-${size}`,
            icon ? 'has-left-icon' : '',
            iconRight ? 'has-right-icon' : '',
            error ? 'input-error' : '',
            className,
          ].filter(Boolean).join(' ')}
          {...props}
        />
        {iconRight && <span className="input-icon input-icon-right">{iconRight}</span>}
      </div>
      {error && <span className="input-error-msg">{error}</span>}
    </div>
  );
}
