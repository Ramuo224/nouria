import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import OfflineBanner from './components/OfflineBanner.jsx'
import Home from './pages/Home.jsx'
import QuranMenu from './pages/QuranMenu.jsx'
import PrayerFasting from './pages/PrayerFasting.jsx'
import ReadQuran from './pages/ReadQuran.jsx'
import ListenQuran from './pages/ListenQuran.jsx'
import ChooseReciter from './pages/ChooseReciter.jsx'
import LearnQuran from './pages/LearnQuran.jsx'
import Kids from './pages/Kids.jsx'
import Duas from './pages/Duas.jsx'
import ReligionQuestions from './pages/ReligionQuestions.jsx'
import Practice from './pages/Practice.jsx'

function App() {
  return (
    <HashRouter>
      <div className="app-shell">
        <OfflineBanner />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/coran" element={<QuranMenu />} />
          <Route path="/coran/lire" element={<ReadQuran />} />
          <Route path="/coran/lire/:numero" element={<ReadQuran />} />
          <Route path="/coran/ecouter" element={<ListenQuran />} />
          <Route path="/coran/imams" element={<ChooseReciter />} />
          <Route path="/coran/apprendre" element={<LearnQuran />} />
          <Route path="/prieres" element={<PrayerFasting />} />
          <Route path="/enfants" element={<Kids />} />
          <Route path="/invocations" element={<Duas />} />
          <Route path="/questions" element={<ReligionQuestions />} />
          <Route path="/pratique" element={<Practice />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <BottomNav />
      </div>
    </HashRouter>
  )
}

export default App
