import Icon from './Icon.jsx'

function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <Icon name="moon" />
      <Icon className="ornament-mosque" name="mosque" />
      <Icon name="sparkle" />
    </div>
  )
}

export default Ornament
