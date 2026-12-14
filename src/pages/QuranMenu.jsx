import Header from '../components/Header.jsx'
import GoldCard from '../components/GoldCard.jsx'
import { useNavigate } from 'react-router-dom'

function QuranMenu() {
  const navigate = useNavigate()

  return (
    <main className="page">
      <Header title="Coran" icon="⌕" />
      <GoldCard
        title="Lire le Coran"
        subtitle="Les 114 sourates"
        icon="▤"
        onClick={() => navigate('/coran/lire')}
      />
      <GoldCard
        title="Écouter le Coran"
        subtitle="Lecture audio"
        icon="▶"
        onClick={() => navigate('/coran/ecouter')}
      />
      <GoldCard
        title="Apprendre le Coran pas à pas"
        subtitle="Six étapes d'apprentissage"
        icon="graduation"
        onClick={() => navigate('/coran/apprendre')}
      />
    </main>
  )
}

export default QuranMenu
