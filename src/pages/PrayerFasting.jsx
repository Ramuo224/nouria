import { useState } from 'react'
import Header from '../components/Header.jsx'
import useLocation from '../hooks/useLocation.js'
import usePrayerSchedule from '../hooks/usePrayerSchedule.js'
import { formatCountdown, getHijriDateLabel, PRAYERS } from '../services/prayerApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

const METHODS = [
  { value: 3, label: 'Ligue islamique mondiale' },
  { value: 2, label: 'ISNA' },
  { value: 4, label: 'Umm al-Qura' },
  { value: 5, label: 'Égypte' },
]

function getTodayKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function PrayerFasting() {
  const { position, status: locationStatus } = useLocation()
  const [city, setCity] = useState(() => readStorage('nouria.city', null))
  const [cityName, setCityName] = useState(city?.city || '')
  const [countryName, setCountryName] = useState(city?.country || '')
  const [settings, setSettings] = useState(() => readStorage('nouria.settings', {}))
  const selectedLocation = position || city
  const schedule = usePrayerSchedule(selectedLocation, settings.calculationMethod || 3)
  const [fasting, setFasting] = useState(() => readStorage('nouria.fasting', {
    ramadanDays: [],
    makeupDays: 0,
  }))

  function saveCity(event) {
    event.preventDefault()
    const nextCity = { city: cityName.trim(), country: countryName.trim() }
    if (!nextCity.city || !nextCity.country) return
    writeStorage('nouria.city', nextCity)
    setCity(nextCity)
  }

  function updateMethod(event) {
    const nextSettings = {
      ...settings,
      calculationMethod: Number(event.target.value),
    }
    setSettings(nextSettings)
    writeStorage('nouria.settings', nextSettings)
  }

  function markFastedToday() {
    const today = getTodayKey(schedule.now)
    const ramadanDays = fasting.ramadanDays || []
    if (ramadanDays.includes(today)) return
    const nextFasting = {
      ...fasting,
      ramadanDays: [...ramadanDays, today].slice(-30),
    }
    setFasting(nextFasting)
    writeStorage('nouria.fasting', nextFasting)
  }

  function adjustMakeupDays(change) {
    const nextFasting = {
      ...fasting,
      makeupDays: Math.max(0, (fasting.makeupDays || 0) + change),
    }
    setFasting(nextFasting)
    writeStorage('nouria.fasting', nextFasting)
  }

  const todayKey = getTodayKey(schedule.now)
  const alreadyMarked = (fasting.ramadanDays || []).includes(todayKey)
  const hijri = schedule.timings?.date?.hijri

  return (
    <main className="page">
      <Header title="Prières et Jeûne" icon="◷" />

      <section className="prayer-panel">
        <div className="section-heading">
          <h2>Horaires de prière</h2>
          <label className="method-select">
            <span>Méthode</span>
            <select value={settings.calculationMethod || 3} onChange={updateMethod}>
              {METHODS.map((method) => (
                <option key={method.value} value={method.value}>{method.label}</option>
              ))}
            </select>
          </label>
        </div>

        <p className="date-line">
          {schedule.now.toLocaleDateString('fr-FR', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          })}
          {hijri && <span>{getHijriDateLabel(hijri)}</span>}
        </p>

        {schedule.nextPrayer && (
          <div className="next-prayer-banner">
            <strong>Prochaine prière : {schedule.nextPrayer.label}</strong>
            <span>
              {schedule.nextPrayer.time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              {' · '}
              {formatCountdown(schedule.nextPrayer.time - schedule.now)}
            </span>
          </div>
        )}

        {schedule.loading && <p className="status-message">Chargement des horaires...</p>}
        {schedule.error && <p className="status-message error-message">{schedule.error}</p>}
        {schedule.tomorrowError && <p className="status-message error-message">{schedule.tomorrowError}</p>}

        {schedule.timings && (
          <div className="prayer-times">
            {PRAYERS.map((prayer) => (
              <div
                className={`prayer-time-row${schedule.nextPrayer?.key === prayer.key ? ' next' : ''}`}
                key={prayer.key}
              >
                <span className="prayer-time-icon" aria-hidden="true">{prayer.icon}</span>
                <strong>{prayer.label}</strong>
                <time>{schedule.timings.timings[prayer.key]?.match(/\d{1,2}:\d{2}/)?.[0] || '—'}</time>
              </div>
            ))}
          </div>
        )}
      </section>

      {!position && locationStatus === 'unavailable' && (
        <form className="city-form" onSubmit={saveCity}>
          <p>Indique une ville si tu ne souhaites pas partager ta position.</p>
          <label>
            Ville
            <input value={cityName} onChange={(event) => setCityName(event.target.value)} required />
          </label>
          <label>
            Pays
            <input value={countryName} onChange={(event) => setCountryName(event.target.value)} required />
          </label>
          <button className="gold-button" type="submit">Calculer les horaires</button>
        </form>
      )}

      <section className="fasting-panel">
        <h2>Suivi du jeûne du Ramadan</h2>
        <p>{Math.min(30, (fasting.ramadanDays || []).length)} jours faits sur 30</p>
        <div className="fasting-progress">
          <div
            className="fasting-progress-fill"
            style={{ width: `${Math.min(100, ((fasting.ramadanDays || []).length / 30) * 100)}%` }}
          />
        </div>
        <button className="gold-button" type="button" disabled={alreadyMarked} onClick={markFastedToday}>
          {alreadyMarked ? 'Jeûne du jour enregistré' : "J'ai jeûné aujourd'hui"}
        </button>
      </section>

      <section className="makeup-panel">
        <h2>Jours de rattrapage</h2>
        <div className="counter-control">
          <button type="button" onClick={() => adjustMakeupDays(-1)} aria-label="Retirer un jour">−</button>
          <strong>{fasting.makeupDays || 0}</strong>
          <button type="button" onClick={() => adjustMakeupDays(1)} aria-label="Ajouter un jour">+</button>
        </div>
      </section>
    </main>
  )
}

export default PrayerFasting
