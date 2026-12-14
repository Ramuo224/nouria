import Icon from './Icon.jsx'

function GoldCard({ title, subtitle, icon = '✦', active = false, onClick }) {
  const Tag = onClick ? 'button' : 'article'

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`gold-card${active ? ' active' : ''}`}
      onClick={onClick}
    >
      <Icon className="gold-card-icon" name={icon} />
      <span className="gold-card-copy">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <span className="gold-card-chevron" aria-hidden="true">›</span>
    </Tag>
  )
}

export default GoldCard
