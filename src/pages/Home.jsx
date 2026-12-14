import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GoldCard from '../components/GoldCard.jsx'
import Icon from '../components/Icon.jsx'
import Ornament from '../components/Ornament.jsx'
import useLocation from '../hooks/useLocation.js'
import usePrayerSchedule from '../hooks/usePrayerSchedule.js'
import { formatCountdown } from '../services/prayerApi.js'
import { getAyah } from '../services/quranApi.js'
import { readStorage } from '../services/storage.js'

const DAILY_VERSES = ['94:6', '93:5', '2:286', '3:139', '13:28', '39:53', '65:3', '2:152']

function getDayOfYear(date) {
  const startOfYear = new Date(date.getFullYear(), 0, 0)
  return Math.floor((date - startOfYear) / 86400000)
}

function Home() {
  const navigate = useNavigate()
  const { position, status: locationStatus } = useLocation()
  const [city] = useState(() => readStorage('nouria.city', null))
  const [settings] = useState(() => readStorage('nouria.settings', {}))
  const location = position || city
  const schedule = usePrayerSchedule(location, settings.calculationMethod || 3)
  const [verse, setVerse] = useState(null)
  const [verseError, setVerseError] = useState('')
  const verseReference = useMemo(() => (
    DAILY_VERSES[getDayOfYear(schedule.now) % DAILY_VERSES.length]
  ), [schedule.now.getFullYear(), getDayOfYear(schedule.now)])
  const lastRead = readStorage('nouria.lastRead', null)

  useEffect(() => {
    let cancelled = false
    setVerse(null)
    setVerseError('')
    getAyah(verseReference)
      .then((result) => {
        if (!cancelled) setVerse(result)
      })
      .catch((requestError) => {
        if (!cancelled) setVerseError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [verseReference])

  const countdown = schedule.nextPrayer
    ? formatCountdown(schedule.nextPrayer.time - schedule.now)
    : null
  const arabicVerse = verse?.[0]
  const frenchVerse = verse?.[1]

  return (
    <main className="page home-page">
      <div className="home-brand">
        <Icon className="home-lantern" name="mosque" size={42} />
        <h1 className="page-title">NOURIA</h1>
        <p>Je suis NOURIA, je suis ta foi, je suis là pour te guider.</p>
        <Ornament />
      </div>

      <GoldCard
        title={schedule.nextPrayer ? `Prochaine prière : ${schedule.nextPrayer.label}` : 'Prochaine prière'}
        subtitle={schedule.loading
          ? 'Chargement des horaires...'
          : schedule.error || schedule.tomorrowError || (schedule.nextPrayer
            ? `${schedule.nextPrayer.time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · dans ${countdown}`
            : 'Autorise la position ou indique une ville dans Prières')}
        icon="clock"
        onClick={() => navigate('/prieres')}
      />

      <GoldCard
        title="Invocations et rappels"
        subtitle="Coran et hadiths authentifiés, sources exactes"
        icon="heart"
        onClick={() => navigate('/invocations')}
      />

      <article className="daily-verse-card">
        <h2>Verset du jour</h2>
        {arabicVerse && frenchVerse ? (
          <>
            <p className="arabic-text">{arabicVerse.text}</p>
            <p className="french-text">{frenchVerse.text}</p>
            <small>Sourate {arabicVerse.surah.englishName}, {arabicVerse.numberInSurah}</small>
          </>
        ) : (
          <p className="french-text">{verseError || 'Chargement du verset...'}</p>
        )}
      </article>

      {locationStatus === 'requesting' && (
        <p className="location-notice">
          NOURIA utilise ta position pour calculer les horaires de prière et la Qibla.
        </p>
      )}

      {lastRead?.surah && (
        <button
          className="gold-button"
          type="button"
          onClick={() => navigate(`/coran/lire/${lastRead.surah}`)}
        >
          Reprendre la lecture · Sourate {lastRead.surah}
        </button>
      )}

      <div className="quick-links">
        {[
          ['Coran', '/coran', 'book'],
          ['Prières', '/prieres', 'clock'],
          ['Invocations', '/invocations', 'heart'],
          ['Apprendre', '/pratique', 'graduation'],
          ['Questions', '/questions', 'help'],
          ['Enfants', '/enfants', 'sparkle'],
        ].map(([label, path, icon]) => (
          <button className="quick-link" type="button" key={path} onClick={() => navigate(path)}>
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </div>
    </main>
  )
}

export default Home
