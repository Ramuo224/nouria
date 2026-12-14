function ProgressBar({ value = 0, label = 'Progression' }) {
  const safeValue = Math.max(0, Math.min(100, value))

  return (
    <div className="progress-wrap" aria-label={`${label} : ${safeValue} pour cent`}>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${safeValue}%` }} />
      </div>
      <strong>{safeValue}%</strong>
    </div>
  )
}

export default ProgressBar
