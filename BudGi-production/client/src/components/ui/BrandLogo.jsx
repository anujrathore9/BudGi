import logoImage from '../../logo/budgi-logo-new.png';

export default function BrandLogo({ size = 28, text = 'BudGi', className = '' }) {
  return (
    <div className={`brand-logo ${className}`.trim()} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <img
        src={logoImage}
        alt="BudGi logo"
        width={size}
        height={size}
        className="brand-logo-image"
        style={{ objectFit: 'contain' }}
      />
      {text ? <span>{text}</span> : null}
    </div>
  );
}
