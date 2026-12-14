import { useNavigate } from 'react-router-dom'

function Header({ title, icon = '✦' }) {
  const navigate = useNavigate()

  return (
    <header className="app-header">
      <button className="header-button" type="button" onClick={() => navigate(-1)} aria-label="Retour">
        ‹
      </button>
      <h1>{title}</h1>
      <span className="header-icon" aria-hidden="true">{icon}</span>
    </header>
  )
}

export default Header
