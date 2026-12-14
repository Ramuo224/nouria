const BASE_URL = 'https://api.aladhan.com/v1'

export const PRAYERS = [
  { key: 'Fajr', label: 'Fajr', icon: '☾' },
  { key: 'Dhuhr', label: 'Dhuhr', icon: '☀' },
  { key: 'Asr', label: 'Asr', icon: '◷' },
  { key: 'Maghrib', label: 'Maghrib', icon: '◒' },
  { key: 'Isha', label: 'Isha', icon: '✦' },
]

export function formatApiDate(date) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}-${month}-${date.getFullYear()}`
}

async function fetchCached(url, cacheKey) {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Réponse Aladhan invalide')
    const result = await response.json()
    if (result.code !== 200 || !result.data) throw new Error('Réponse Aladhan invalide')
    localStorage.setItem(cacheKey, JSON.stringify(result.data))
    return result.data
  } catch {
    const cached = localStorage.getItem(cacheKey)
    if (cached) return JSON.parse(cached)
    throw new Error('Pas de connexion, réessaie')
  }
}

function locationQuery(location) {
  if (location?.latitude != null && location?.longitude != null) {
    return `latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}`
  }
  if (location?.city && location?.country) {
    return `city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country)}`
  }
  throw new Error('Indique ta position ou une ville pour calculer les horaires.')
}

export function getPrayerTimes(date, location, method = 3) {
  const datePath = formatApiDate(date)
  const query = locationQuery(location)
  const endpoint = location?.latitude != null && location?.longitude != null
    ? 'timings'
    : 'timingsByCity'
  const url = `${BASE_URL}/${endpoint}/${datePath}?${query}&method=${method}`
  const cacheKey = `nouria.cache.prayers.${datePath}.${query}.method-${method}`
  return fetchCached(url, cacheKey)
}

export function getMonthlyCalendar(date, location, method = 3) {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const query = locationQuery(location)
  const endpoint = location?.latitude != null && location?.longitude != null
    ? 'calendar'
    : 'calendarByCity'
  const url = `${BASE_URL}/${endpoint}/${year}/${month}?${query}&method=${method}`
  const cacheKey = `nouria.cache.calendar.${year}-${month}.${query}.method-${method}`
  return fetchCached(url, cacheKey)
}

export function getHijriToGregorianDate(day, month, year) {
  const date = `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`
  const cacheKey = `nouria.cache.hijri-conversion.${date}`
  return fetchCached(`${BASE_URL}/hToG/${date}`, cacheKey)
}

export function getNextPrayer(timings, now, tomorrowTimings) {
  if (!timings?.timings) return null

  for (const prayer of PRAYERS) {
    const timeMatch = timings.timings[prayer.key]?.match(/(\d{1,2}):(\d{2})/)
    if (!timeMatch) continue
    const occurrence = new Date(now)
    occurrence.setHours(Number(timeMatch[1]), Number(timeMatch[2]), 0, 0)
    if (occurrence > now) return { ...prayer, time: occurrence }
  }

  const fajrMatch = tomorrowTimings?.timings?.Fajr?.match(/(\d{1,2}):(\d{2})/)
  if (!fajrMatch) return null
  const tomorrowFajr = new Date(now)
  tomorrowFajr.setDate(tomorrowFajr.getDate() + 1)
  tomorrowFajr.setHours(Number(fajrMatch[1]), Number(fajrMatch[2]), 0, 0)
  return { key: 'Fajr', label: 'Fajr', icon: '☾', time: tomorrowFajr }
}

export function formatCountdown(milliseconds) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

export function getHijriDateLabel(hijri) {
  if (!hijri) return ''
  const months = [
    'Mouharram', 'Safar', 'Rabia al-awwal', 'Rabia ath-thani',
    'Joumada al-oula', 'Joumada ath-thania', 'Rajab', 'Chaabane',
    'Ramadan', 'Chawwal', 'Dhou al-qi`da', 'Dhou al-hijja',
  ]
  const monthName = months[Number(hijri.month?.number) - 1] || hijri.month?.en || ''
  return `${hijri.day} ${monthName} ${hijri.year}`
}
