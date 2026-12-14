import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'

function Header({ title, icon = '✦' }) {
  const navigate = useNavigate()

  return (
    <header className="app-header">
      <button className="header-button" type="button" onClick={() => navigate(-1)} aria-label="Retour">
        <Icon name="arrow-left" size={22} />
      </button>
      <h1>{title}</h1>
      <Icon className="header-icon" name={icon} size={22} />
    </header>
  )
}

export default Header
