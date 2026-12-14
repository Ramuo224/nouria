import { useEffect, useState } from 'react'

function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine,
  )

  useEffect(() => {
    function updateStatus() {
      setIsOffline(!navigator.onLine)
    }

    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)
    return () => {
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div className="offline-banner" role="status">
      Mode hors ligne · Les contenus déjà consultés restent disponibles.
    </div>
  )
}

export default OfflineBanner
