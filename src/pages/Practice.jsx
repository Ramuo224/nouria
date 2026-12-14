import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header.jsx'
import SourceLinks from '../components/SourceLinks.jsx'
import useLocation from '../hooks/useLocation.js'
import {
  getHijriToGregorianDate,
  getMonthlyCalendar,
  getHijriDateLabel,
} from '../services/prayerApi.js'
import practiceContent from '../data/practice.json'
import { getNames99 } from '../services/practiceApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

function parseGregorianDate(value) {
  const [day, month, year] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getNextMondayOrThursday(today) {
  const nextDate = new Date(today)
  nextDate.setHours(0, 0, 0, 0)
  nextDate.setDate(nextDate.getDate() + 1)

  while (nextDate.getDay() !== 1 && nextDate.getDay() !== 4) {
    nextDate.setDate(nextDate.getDate() + 1)
  }
  return nextDate
}

function Practice() {
  const { position } = useLocation()
  const [city] = useState(() => readStorage('nouria.city', null))
  const [settings] = useState(() => readStorage('nouria.settings', {}))
  const location = position || city
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [calendar, setCalendar] = useState([])
  const [calendarError, setCalendarError] = useState('')
  const [ramadanDate, setRamadanDate] = useState(null)
  const [ramadanError, setRamadanError] = useState('')
  const [fasting, setFasting] = useState(() => readStorage('nouria.fasting', {
    ramadanDays: [],
    makeupDays: 0,
  }))
  const [names, setNames] = useState([])
  const [namesError, setNamesError] = useState('')
  const [learningMode, setLearningMode] = useState(false)
  const todayKey = getDateKey(new Date())
  const [dhikr, setDhikr] = useState(() => {
    const saved = readStorage('nouria.dhikr', null)
    return saved?.date === todayKey ? saved.count : 0
  })
  const dhikrPractice = practiceContent.find((item) => item.id === 'dhikr')

  useEffect(() => {
    let cancelled = false
    getNames99()
      .then((result) => {
        if (!cancelled) setNames(result)
      })
      .catch((requestError) => {
        if (!cancelled) setNamesError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!location) {
      setCalendar([])
      return
    }

    let cancelled = false
    setCalendarError('')
    getMonthlyCalendar(month, location, settings.calculationMethod || 3)
      .then((result) => {
        if (!cancelled) setCalendar(result)
      })
      .catch((requestError) => {
        if (!cancelled) setCalendarError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [location, month, settings.calculationMethod])

  const todayData = calendar.find((item) => item.date?.gregorian?.date
    && getDateKey(parseGregorianDate(item.date.gregorian.date)) === getDateKey(new Date()))
  const hijri = todayData?.date?.hijri

  useEffect(() => {
    if (!hijri) return

    const hijriMonth = Number(hijri.month.number)
    const hijriYear = Number(hijri.year) + (hijriMonth > 9 ? 1 : 0)
    let cancelled = false
    setRamadanError('')
    getHijriToGregorianDate(1, 9, hijriYear)
      .then((result) => {
        if (!cancelled) setRamadanDate(result.gregorian)
      })
      .catch((requestError) => {
        if (!cancelled) setRamadanError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [hijri?.year, hijri?.month?.number])

  const calendarCells = useMemo(() => {
    if (!calendar.length) return []
    const firstDate = parseGregorianDate(calendar[0].date.gregorian.date)
    const leadingBlanks = (firstDate.getDay() + 6) % 7
    return [
      ...Array(leadingBlanks).fill(null),
      ...calendar,
    ]
  }, [calendar])

  const nextFastDay = getNextMondayOrThursday(new Date())
  const nextWhiteDay = calendar.find((item) => {
    const day = Number(item.date?.hijri?.day)
    const date = item.date?.gregorian?.date
      ? parseGregorianDate(item.date.gregorian.date)
      : null
    return date && date >= new Date(new Date().setHours(0, 0, 0, 0)) && [13, 14, 15].includes(day)
  })

  function changeMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))
  }

  function adjustMakeupDays(amount) {
    const nextFasting = {
      ...fasting,
      makeupDays: Math.max(0, (fasting.makeupDays || 0) + amount),
    }
    setFasting(nextFasting)
    writeStorage('nouria.fasting', nextFasting)
  }

  function incrementDhikr() {
    const nextCount = dhikr + 1
    setDhikr(nextCount)
    writeStorage('nouria.dhikr', { date: todayKey, count: nextCount })
  }

  function resetDhikr() {
    setDhikr(0)
    writeStorage('nouria.dhikr', { date: todayKey, count: 0 })
  }

  return (
    <main className="page">
      <Header title="Pratique Islamique" icon="⚙" />

      <section className="fasting-cards">
        <article className="fasting-card">
          <span aria-hidden="true">☾</span>
          <h2>Ramadan</h2>
          <p>
            {ramadanDate?.date
              ? `Début estimé par Aladhan : ${ramadanDate.date}`
              : ramadanError || 'Calcul de la date hégirienne...'}
          </p>
        </article>
        <article className="fasting-card">
          <span aria-hidden="true">◷</span>
          <h2>Lundis et jeudis</h2>
          <p>Prochain jour : {nextFastDay.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </article>
        <article className="fasting-card">
          <span aria-hidden="true">☾</span>
          <h2>Jours blancs</h2>
          <p>
            {nextWhiteDay
              ? `Prochain jour : ${parseGregorianDate(nextWhiteDay.date.gregorian.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
              : 'Dates disponibles dans le calendrier du mois'}
          </p>
        </article>
        <article className="fasting-card makeup-card">
          <span aria-hidden="true">＋</span>
          <h2>Jours de rattrapage</h2>
          <div className="counter-control">
            <button type="button" onClick={() => adjustMakeupDays(-1)} aria-label="Retirer un jour">−</button>
            <strong>{fasting.makeupDays || 0}</strong>
            <button type="button" onClick={() => adjustMakeupDays(1)} aria-label="Ajouter un jour">+</button>
          </div>
        </article>
      </section>

      <section className="practice-sections">
        <details className="practice-accordion">
          <summary>Les 99 Noms d’Allah (Asma Ul Husna)</summary>
          <p className="status-message">
            La liste contient exactement 99 noms arabes distincts, fournis par Aladhan. Cette API ne fournit pas de traduction française dans sa réponse ; aucun sens français non vérifié n’est affiché.
          </p>
          <SourceLinks sources={practiceContent.find((item) => item.id === 'names99')?.sources} label="Source des noms arabes" />
          <button
            className="gold-button"
            type="button"
            onClick={() => setLearningMode((current) => !current)}
          >
            {learningMode ? 'Afficher les traductions validées' : 'Mode apprentissage'}
          </button>
          {namesError && <p className="status-message error-message">{namesError}</p>}
          {names.length === 0 && !namesError && <p className="status-message">Chargement des 99 Noms...</p>}
          <div className="names-grid">
            {names.map((name) => (
              <article className="name-card" key={name.number}>
                <span className="name-number">{name.number}</span>
                <p className="name-arabic" lang="ar" dir="rtl">{name.name}</p>
                <strong>{name.transliteration}</strong>
                {!learningMode && (
                  name.validated && name.french
                    ? <p>{name.french}</p>
                    : <small>Traduction à valider</small>
                )}
              </article>
            ))}
          </div>
        </details>

        {practiceContent.filter((item) => item.id !== 'names99' && item.id !== 'dhikr').map((item) => (
          <details className="practice-accordion" key={item.id}>
            <summary>{item.title}</summary>
            {item.validated && item.content.length > 0
              ? item.content.map((step, index) => <p key={`${item.id}-${index}`}>{step}</p>)
              : <p className="status-message">Fiche de pratique non renseignée. Ajoute un contenu et sa source vérifiés dans practice.json avant de l’afficher.</p>}
            {item.source && <small className="dua-source">{item.source}</small>}
            <SourceLinks sources={item.sources} />
          </details>
        ))}

        <section className="dhikr-counter">
          <h2>Compteur quotidien</h2>
          {dhikrPractice?.validated && dhikrPractice.content.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <SourceLinks sources={dhikrPractice?.sources} />
          <strong>{dhikr}</strong>
          <div>
            <button type="button" className="gold-button" onClick={incrementDhikr}>Ajouter une répétition</button>
            <button type="button" className="secondary-button" onClick={resetDhikr}>Remettre à zéro</button>
          </div>
        </section>
      </section>

      <section className="month-calendar">
        <div className="calendar-heading">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Mois précédent">‹</button>
          <h2>{month.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Mois suivant">›</button>
        </div>
        {hijri && <p className="date-line">{getHijriDateLabel(hijri)}</p>}
        {calendarError && <p className="status-message error-message">{calendarError}</p>}
        {!location && <p className="status-message">Autorise la position sur Accueil ou configure ta ville dans Prières.</p>}
        {location && calendar.length === 0 && !calendarError && <p className="status-message">Chargement du calendrier...</p>}
        <div className="calendar-grid">
          {WEEKDAYS.map((day) => <strong className="calendar-weekday" key={day}>{day}</strong>)}
          {calendarCells.map((item, index) => {
            if (!item) return <span className="calendar-empty" key={`empty-${index}`} />
            const date = parseGregorianDate(item.date.gregorian.date)
            const hijriDay = Number(item.date.hijri.day)
            const isWhiteDay = [13, 14, 15].includes(hijriDay)
            const isMondayOrThursday = date.getDay() === 1 || date.getDay() === 4
            const isToday = getDateKey(date) === getDateKey(new Date())
            const classes = [
              'calendar-day',
              isMondayOrThursday || isWhiteDay ? 'fasting-day' : '',
              isToday ? 'today' : '',
            ].filter(Boolean).join(' ')

            return (
              <span className={classes} key={item.date.gregorian.date} title={isWhiteDay ? 'Jour blanc' : isMondayOrThursday ? 'Lundi ou jeudi' : ''}>
                {date.getDate()}
              </span>
            )
          })}
        </div>
        <p className="calendar-legend"><span /> Jours de jeûne suggérés · Jour actuel entouré</p>
      </section>
    </main>
  )
}

export default Practice
