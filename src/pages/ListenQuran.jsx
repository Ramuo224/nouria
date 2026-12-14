import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Player from '../components/Player.jsx'
import SourceLinks from '../components/SourceLinks.jsx'
import { getSurah, getSurahs } from '../services/quranApi.js'
import { getContinuousSurahAudio, getReciterById } from '../services/audioApi.js'
import {
  downloadSurahAudio,
  getAudioDownloads,
  getDownloadedAudioUrl,
  removeAudioDownload,
} from '../services/audioDownloads.js'
import { readStorage, writeStorage } from '../services/storage.js'

function ListenQuran() {
  const navigate = useNavigate()
  const [surahs, setSurahs] = useState([])
  const [surahNumber, setSurahNumber] = useState(() => readStorage('nouria.lastAudio', {}).surah || 1)
  const [surah, setSurah] = useState(null)
  const [error, setError] = useState('')
  const reciterId = readStorage('nouria.reciter', 'mishary-alafasy')
  const reciter = getReciterById(reciterId)
  const [repeat, setRepeat] = useState(() => readStorage('nouria.settings', {}).repeat || false)
  const [speed, setSpeed] = useState(() => readStorage('nouria.settings', {}).audioSpeed || 1)
  const [activeVerse, setActiveVerse] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [followVerses, setFollowVerses] = useState(false)
  const [surahAudio, setSurahAudio] = useState(null)
  const [audioLoading, setAudioLoading] = useState(true)
  const [audioNotice, setAudioNotice] = useState('')
  const [playbackUrl, setPlaybackUrl] = useState('')
  const [downloads, setDownloads] = useState(getAudioDownloads)
  const [downloadLoading, setDownloadLoading] = useState(false)
  const [downloadMessage, setDownloadMessage] = useState('')
  const verseElements = useRef(new Map())
  const playerRef = useRef(null)
  const manualScrollAtRef = useRef(0)

  useEffect(() => {
    getSurahs().then(setSurahs).catch((requestError) => setError(requestError.message))
  }, [])

  useEffect(() => {
    let cancelled = false
    setSurah(null)
    setError('')

    getSurah(surahNumber)
      .then((result) => {
        if (!cancelled) setSurah(result)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message)
      })

    setActiveVerse(null)
    setIsPlaying(false)
    setFollowVerses(false)
    verseElements.current.clear()
    writeStorage('nouria.lastAudio', { surah: surahNumber })

    return () => {
      cancelled = true
    }
  }, [surahNumber])

  useEffect(() => {
    let cancelled = false
    setSurahAudio(null)
    setAudioLoading(true)
    setAudioNotice('')
    setActiveVerse(null)
    setIsPlaying(false)

    getContinuousSurahAudio(reciter, surahNumber)
      .then((audioData) => {
        if (!cancelled) {
          setSurahAudio(audioData)
          setAudioNotice(audioData.notice)
        }
      })
      .catch((requestError) => {
        if (!cancelled) setAudioNotice(requestError.message)
      })
      .finally(() => {
        if (!cancelled) setAudioLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [surahNumber, reciter])

  useEffect(() => {
    let cancelled = false
    let objectUrl = ''
    setPlaybackUrl('')

    if (!surahAudio?.audioUrl) {
      return () => {
        cancelled = true
      }
    }

    getDownloadedAudioUrl(surahAudio.audioUrl)
      .then((cachedUrl) => {
        if (cancelled) {
          if (cachedUrl) URL.revokeObjectURL(cachedUrl)
          return
        }
        objectUrl = cachedUrl || ''
        setPlaybackUrl(cachedUrl || surahAudio.audioUrl)
      })
      .catch(() => {
        if (!cancelled) {
          setPlaybackUrl(surahAudio.audioUrl)
          setDownloadMessage('Impossible de vérifier le cache audio local. La lecture en ligne reste disponible.')
        }
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [surahAudio?.audioUrl])

  useEffect(() => {
    function markManualScroll() {
      manualScrollAtRef.current = Date.now()
    }

    function handleKeyDown(event) {
      if (
        ['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp'].includes(event.key)
        || event.code === 'Space'
      ) {
        markManualScroll()
      }
    }

    function handleScroll() {
      if (Date.now() - manualScrollAtRef.current > 1200) return

      const playerBottom = playerRef.current?.getBoundingClientRect().bottom
      if (playerBottom !== undefined) setFollowVerses(playerBottom <= 0)
    }

    window.addEventListener('wheel', markManualScroll, { passive: true })
    window.addEventListener('touchmove', markManualScroll, { passive: true })
    window.addEventListener('pointerdown', markManualScroll, { passive: true })
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('wheel', markManualScroll)
      window.removeEventListener('touchmove', markManualScroll)
      window.removeEventListener('pointerdown', markManualScroll)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    if (!isPlaying || !followVerses || activeVerse === null) return

    const activeElement = verseElements.current.get(activeVerse)
    if (!activeElement) return

    const bounds = activeElement.getBoundingClientRect()
    const outsideViewport = bounds.top < 56 || bounds.bottom > window.innerHeight - 56
    if (outsideViewport) {
      activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [activeVerse, followVerses, isPlaying])

  function saveSettings(nextRepeat, nextSpeed) {
    const settings = readStorage('nouria.settings', {})
    writeStorage('nouria.settings', {
      ...settings,
      repeat: nextRepeat,
      audioSpeed: nextSpeed,
    })
  }

  function moveSurah(change) {
    setSurahNumber((current) => Math.max(1, Math.min(114, current + change)))
  }

  const arabicEdition = surah?.[0]
  const frenchEdition = surah?.[1]
  const verseTimings = surahAudio?.verseTimings || []
  const hasCompleteVerseTimings = verseTimings.length > 0
    && verseTimings.length === arabicEdition?.ayahs.length
  const canPlayAudio = Boolean(surahAudio?.audioUrl)

  function updateActiveVerse(currentTime) {
    if (!hasCompleteVerseTimings) return

    // The timing API uses milliseconds; media currentTime is in seconds.
    const currentTimeMs = currentTime * 1000
    const timing = verseTimings.find(
      (item) => currentTimeMs >= item.timestampFrom && currentTimeMs < item.timestampTo,
    )
    if (timing) {
      setActiveVerse((current) => (
        current === timing.numberInSurah ? current : timing.numberInSurah
      ))
    }
  }

  async function handleDownload() {
    if (!surahAudio?.audioUrl) return

    setDownloadLoading(true)
    setDownloadMessage('')
    try {
      const nextDownloads = await downloadSurahAudio({
        audioUrl: surahAudio.audioUrl,
        surahNumber,
        surahName: arabicEdition?.englishName || `Sourate ${surahNumber}`,
        reciterId: reciter.id,
        reciterName: reciter.name,
      })
      setDownloads(nextDownloads)
      setDownloadMessage('Sourate téléchargée pour l’écoute hors ligne.')
    } catch (requestError) {
      setDownloadMessage(requestError.message)
    } finally {
      setDownloadLoading(false)
    }
  }

  async function handleRemoveDownload(audioUrl) {
    setDownloadMessage('')
    try {
      setDownloads(await removeAudioDownload(audioUrl))
      setDownloadMessage('Téléchargement supprimé.')
    } catch (requestError) {
      setDownloadMessage(requestError.message)
    }
  }

  const currentDownload = downloads.some((item) => item.audioUrl === surahAudio?.audioUrl)

  return (
    <main className="page">
      <Header title="Écouter le Coran" icon="▶" />
      <div className="audio-selector">
        <label>
          <span>Sourate</span>
          <select value={surahNumber} onChange={(event) => setSurahNumber(Number(event.target.value))}>
            {surahs.map((item) => (
              <option key={item.number} value={item.number}>
                {item.number}. Sourate {item.englishName}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => navigate('/coran/imams')}>
          {reciter.name}
          <small>Changer</small>
        </button>
      </div>
      {error && <p className="status-message error-message">{error}</p>}
      {audioNotice && <p className="status-message" role="status">{audioNotice}</p>}
      {audioLoading && <p className="status-message">Préparation de la sourate complète...</p>}
      {surahAudio && arabicEdition && !hasCompleteVerseTimings && !audioNotice && (
        <p className="status-message" role="status">
          La lecture continue est disponible, mais le surlignage par verset n’est pas synchronisé.
        </p>
      )}
      {canPlayAudio ? (
        <div ref={playerRef}>
          <Player
            src={playbackUrl || surahAudio.audioUrl}
            title={arabicEdition?.englishName ? `Sourate ${arabicEdition.englishName}` : `Sourate ${surahNumber}`}
            artist={reciter.name}
            repeat={repeat}
            speed={speed}
            currentVerse={activeVerse}
            verseCount={arabicEdition?.ayahs.length}
            onRepeatChange={(value) => {
              setRepeat(value)
              saveSettings(value, speed)
            }}
            onSpeedChange={(value) => {
              setSpeed(value)
              saveSettings(repeat, value)
            }}
            onPrevious={() => moveSurah(-1)}
            onNext={() => moveSurah(1)}
            onPlayingChange={setIsPlaying}
            onTimeUpdate={updateActiveVerse}
          />
        </div>
      ) : !audioLoading && (
        <p className="status-message error-message">
          Cette sourate n'est pas disponible avec cet imam.
        </p>
      )}
      {canPlayAudio && (
        <section className="audio-downloads">
          <button
            className="secondary-button"
            type="button"
            onClick={handleDownload}
            disabled={downloadLoading || currentDownload}
          >
            {downloadLoading
              ? 'Téléchargement en cours...'
              : currentDownload
                ? 'Sourate déjà téléchargée'
                : 'Télécharger pour écouter sans internet'}
          </button>
          {downloadMessage && (
            <p className="status-message" role="status">{downloadMessage}</p>
          )}
          <details>
            <summary>Téléchargements ({downloads.length})</summary>
            {downloads.length ? (
              <ul>
                {downloads.map((item) => (
                  <li key={item.audioUrl}>
                    <span>Sourate {item.surahName} · {item.reciterName}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDownload(item.audioUrl)}
                    >
                      Supprimer
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Aucune sourate téléchargée.</p>
            )}
          </details>
        </section>
      )}
      {arabicEdition?.basmala && (
        <p
          className="arabic-text quran-basmala"
          lang="ar"
          dir="rtl"
          aria-label="Basmala d’ouverture, hors numérotation des versets"
        >
          {arabicEdition.basmala}
        </p>
      )}
      {arabicEdition && frenchEdition && (
        <div className="audio-verses">
          {arabicEdition.ayahs.map((ayah) => {
            const french = frenchEdition.ayahs.find((item) => item.numberInSurah === ayah.numberInSurah)
            return (
              <article
                className={`audio-verse${activeVerse === ayah.numberInSurah ? ' active-verse' : ''}`}
                key={ayah.number}
                ref={(element) => {
                  if (element) verseElements.current.set(ayah.numberInSurah, element)
                  else verseElements.current.delete(ayah.numberInSurah)
                }}
              >
                <span>{ayah.numberInSurah}</span>
                <p className="arabic-text">{ayah.text}</p>
                {french && <p className="french-text">{french.text}</p>}
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}

export default ListenQuran
