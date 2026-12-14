import { NavLink, useLocation } from 'react-router-dom'
import Icon from './Icon.jsx'

function BottomNav() {
  const location = useLocation()
  const path = location.pathname

  const isCoran = path === '/coran' || path.startsWith('/coran/')
  const isApprendre = path === '/pratique' || path === '/coran/apprendre' || path === '/enfants'

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Icon name="home" />
        <small>Accueil</small>
      </NavLink>
      <NavLink to="/pratique" className={isApprendre ? 'nav-item active' : 'nav-item'}>
        <Icon name="graduation" />
        <small>Apprendre</small>
      </NavLink>
      <NavLink to="/coran" className={isCoran ? 'nav-item active' : 'nav-item'}>
        <Icon name="book" />
        <small>Coran</small>
      </NavLink>
      <NavLink to="/prieres" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Icon name="calendar" />
        <small>Calendrier</small>
      </NavLink>
      <NavLink to="/invocations" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Icon name="heart" />
        <small>Mon espace</small>
      </NavLink>
    </nav>
  )
}

export default BottomNav
