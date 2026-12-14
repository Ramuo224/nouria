import { useEffect, useState } from 'react'
import { readStorage, writeStorage } from '../services/storage.js'

function useLocation() {
  const [position, setPosition] = useState(() => readStorage('nouria.position', null))
  const [status, setStatus] = useState(() => (
    readStorage('nouria.position', null) ? 'ready' : 'requesting'
  ))

  useEffect(() => {
    if (position) {
      setStatus('ready')
      return
    }

    if (readStorage('nouria.locationPrompted', false)) {
      setStatus('unavailable')
      return
    }

    writeStorage('nouria.locationPrompted', true)
    if (!navigator.geolocation) {
      setStatus('unavailable')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const nextPosition = {
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        }
        writeStorage('nouria.position', nextPosition)
        setPosition(nextPosition)
        setStatus('ready')
      },
      () => setStatus('unavailable'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 86400000 },
    )
  }, [position])

  return { position, status }
}

export default useLocation
