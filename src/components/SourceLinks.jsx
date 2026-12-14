function SourceLinks({ sources, label = 'Sources' }) {
  if (!Array.isArray(sources) || sources.length === 0) return null

  return (
    <div className="source-links">
      <strong>{label} :</strong>
      <ul>
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SourceLinks
