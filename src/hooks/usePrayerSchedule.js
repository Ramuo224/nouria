import { useEffect, useRef, useState } from 'react'
import {
  formatApiDate,
  getNextPrayer,
  getPrayerTimes,
} from '../services/prayerApi.js'

function usePrayerSchedule(location, method) {
  const [now, setNow] = useState(() => new Date())
  const [timings, setTimings] = useState(null)
  const [tomorrowTimings, setTomorrowTimings] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tomorrowError, setTomorrowError] = useState('')
  const requestedTomorrow = useRef('')
  const dateKey = formatApiDate(now)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!location) {
      setTimings(null)
      setError('')
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')
    setTomorrowTimings(null)
    setTomorrowError('')
    requestedTomorrow.current = ''

    getPrayerTimes(now, location, method)
      .then((result) => {
        if (!cancelled) setTimings(result)
      })
      .catch((requestError) => {
        if (!cancelled) {
          setTimings(null)
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [location, method, dateKey])

  useEffect(() => {
    if (!timings || getNextPrayer(timings, now, null) || !location) return

    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowKey = formatApiDate(tomorrow)
    if (requestedTomorrow.current === tomorrowKey) return

    requestedTomorrow.current = tomorrowKey
    getPrayerTimes(tomorrow, location, method)
      .then(setTomorrowTimings)
      .catch((requestError) => setTomorrowError(requestError.message))
  }, [timings, now, location, method])

  return {
    now,
    timings,
    nextPrayer: getNextPrayer(timings, now, tomorrowTimings),
    loading,
    error,
    tomorrowError,
  }
}

export default usePrayerSchedule
