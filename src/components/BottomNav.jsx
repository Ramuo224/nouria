import { NavLink, useLocation } from 'react-router-dom'

function BottomNav() {
  const location = useLocation()
  const path = location.pathname

  const isCoran = path === '/coran' || path.startsWith('/coran/')
  const isApprendre = path === '/pratique' || path === '/coran/apprendre' || path === '/enfants'

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true">⌂</span>
        <small>Accueil</small>
      </NavLink>
      <NavLink to="/pratique" className={isApprendre ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true">◇</span>
        <small>Apprendre</small>
      </NavLink>
      <NavLink to="/coran" className={isCoran ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true">▣</span>
        <small>Coran</small>
      </NavLink>
      <NavLink to="/prieres" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true">◷</span>
        <small>Calendrier</small>
      </NavLink>
      <NavLink to="/invocations" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <span aria-hidden="true">♡</span>
        <small>Mon espace</small>
      </NavLink>
    </nav>
  )
}

export default BottomNav
