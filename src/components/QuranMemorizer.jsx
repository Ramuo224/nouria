import { useEffect, useMemo, useRef, useState } from 'react'
import { getReciterById, getContinuousSurahAudio } from '../services/audioApi.js'
import { getSurah } from '../services/quranApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

function QuranMemorizer({ surahNumbers, repeat = false, allowRepeat = false }) {
  const [surahNumber, setSurahNumber] = useState(surahNumbers[0])
  const [surah, setSurah] = useState(null)
  const [activeAyah, setActiveAyah] = useState(1)
  const [memorizedAyahs, setMemorizedAyahs] = useState(() => {
    const savedAyahs = readStorage('nouria.memorizedVerses', [])
    return Array.isArray(savedAyahs) ? savedAyahs.filter((ayah) => typeof ayah === 'string') : []
  })
  const [hidden, setHidden] = useState(false)
  const [repeatAudio, setRepeatAudio] = useState(repeat)
  const [surahAudio, setSurahAudio] = useState(null)
  const [audioLoading, setAudioLoading] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [playing, setPlaying] = useState(false)
  const [continuePlayback, setContinuePlayback] = useState(false)
  const [error, setError] = useState('')
  const audioRef = useRef(null)
  const pendingAyahRef = useRef(null)
  const stopAtRef = useRef(null)
  const reciter = getReciterById('mishary-alafasy')

  useEffect(() => {
    let cancelled = false
    setSurah(null)
    setError('')
    audioRef.current?.pause()
    setSurahAudio(null)
    setAudioError('')
    setActiveAyah(1)
    setHidden(false)
    setPlaying(false)
    setContinuePlayback(false)
    pendingAyahRef.current = null
    stopAtRef.current = null

    getSurah(surahNumber)
      .then((result) => {
        if (!cancelled) setSurah(result)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [surahNumber])

  useEffect(() => {
    setRepeatAudio(repeat)
  }, [repeat])

  const arabicEdition = surah?.[0]
  const frenchEdition = surah?.[1]
  const ayahs = arabicEdition?.ayahs || []
  const currentArabicAyah = ayahs.find((ayah) => ayah.numberInSurah === activeAyah)
  const currentFrenchAyah = frenchEdition?.ayahs.find((ayah) => ayah.numberInSurah === activeAyah)
  const memorizedCount = useMemo(
    () => ayahs.filter((ayah) => memorizedAyahs.includes(`${surahNumber}:${ayah.numberInSurah}`)).length,
    [ayahs, memorizedAyahs, surahNumber],
  )

  function playPendingAyah() {
    const number = pendingAyahRef.current
    const audio = audioRef.current
    if (number === null || !audio || !surahAudio) return

    const timing = surahAudio.verseTimings.find(
      (item) => item.numberInSurah === number,
    )
    if (!timing) {
      pendingAyahRef.current = null
      setAudioError('Le repère audio de ce verset est indisponible.')
      return
    }

    pendingAyahRef.current = null
    stopAtRef.current = timing.timestampTo / 1000
    try {
      audio.currentTime = timing.timestampFrom / 1000
    } catch {
      stopAtRef.current = null
      setAudioError('Impossible de positionner la lecture sur ce verset. Réessaie.')
      return
    }

    audio.play()
      .then(() => setAudioError(''))
      .catch(() => {
        stopAtRef.current = null
        setAudioError('La lecture a échoué. Vérifie ta connexion puis réessaie.')
      })
  }

  useEffect(() => {
    if (!continuePlayback || !surahAudio || !audioRef.current) return
    setContinuePlayback(false)

    if (audioRef.current.readyState >= 1) {
      playPendingAyah()
    } else {
      audioRef.current.load()
    }
  }, [continuePlayback, surahAudio, activeAyah])

  async function listen() {
    setAudioError('')

    if (!surahAudio) {
      setAudioLoading(true)
      try {
        const audioData = await getContinuousSurahAudio(reciter, surahNumber)
        if (!audioData.verseTimings.length) {
          throw new Error('La synchronisation des versets est indisponible. Connecte-toi puis réessaie.')
        }
        pendingAyahRef.current = activeAyah
        setSurahAudio(audioData)
        setContinuePlayback(true)
      } catch (requestError) {
        setAudioError(requestError.message)
      } finally {
        setAudioLoading(false)
      }
      return
    }

    const audio = audioRef.current
    if (!audio) {
      setAudioError('Le lecteur audio n’est pas prêt. Réessaie.')
      return
    }

    if (audio.paused) {
      pendingAyahRef.current = activeAyah
      setContinuePlayback(true)
    } else {
      stopAtRef.current = null
      pendingAyahRef.current = null
      audio.pause()
    }
  }

  function selectAyah(number) {
    audioRef.current?.pause()
    stopAtRef.current = null
    pendingAyahRef.current = null
    setActiveAyah(number)
    setHidden(false)
    setAudioError('')
    setContinuePlayback(false)
  }

  function rememberAyah() {
    const key = `${surahNumber}:${activeAyah}`
    if (!memorizedAyahs.includes(key)) {
      const nextMemorized = [...memorizedAyahs, key]
      setMemorizedAyahs(nextMemorized)
      writeStorage('nouria.memorizedVerses', nextMemorized)
    }
    audioRef.current?.pause()
    stopAtRef.current = null
    pendingAyahRef.current = null
    setContinuePlayback(false)
    setHidden(false)
    if (activeAyah < ayahs.length) setActiveAyah((current) => current + 1)
  }

  function handleAudioEnded() {
    stopAtRef.current = null
    setPlaying(false)
    if (!repeatAudio || !ayahs.length) return

    const nextAyah = activeAyah < ayahs.length ? activeAyah + 1 : 1
    pendingAyahRef.current = nextAyah
    setActiveAyah(nextAyah)
    setContinuePlayback(true)
  }

  function handleTimeUpdate(event) {
    if (stopAtRef.current === null || event.currentTarget.currentTime < stopAtRef.current) return

    stopAtRef.current = null
    event.currentTarget.pause()
    if (!repeatAudio || !ayahs.length) return

    const nextAyah = activeAyah < ayahs.length ? activeAyah + 1 : 1
    pendingAyahRef.current = nextAyah
    setActiveAyah(nextAyah)
    setContinuePlayback(true)
  }

  return (
    <section className="quran-memorizer">
      {surahNumbers.length > 1 && (
        <label className="memorizer-surah-select">
          Sourate
          <select
            value={surahNumber}
            onChange={(event) => setSurahNumber(Number(event.target.value))}
          >
            {surahNumbers.map((number) => (
              <option value={number} key={number}>Sourate {number}</option>
            ))}
          </select>
        </label>
      )}

      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {!surah && !error && <p className="status-message">Chargement du texte coranique...</p>}

      {arabicEdition && currentArabicAyah && (
        <>
          <p className="memorizer-progress">
            {arabicEdition.englishName} · verset {activeAyah} sur {ayahs.length}
            {' · '}{memorizedCount} mémorisé(s)
          </p>
          <div className="memorizer-ayah-controls">
            <button
              type="button"
              onClick={() => selectAyah(Math.max(1, activeAyah - 1))}
              disabled={activeAyah === 1}
            >
              Verset précédent
            </button>
            <button
              type="button"
              onClick={() => selectAyah(Math.min(ayahs.length, activeAyah + 1))}
              disabled={activeAyah === ayahs.length}
            >
              Verset suivant
            </button>
          </div>
          {activeAyah === 1 && arabicEdition.basmala && (
            <p
              className="arabic-text quran-basmala"
              lang="ar"
              dir="rtl"
              aria-label="Basmala d’ouverture, hors numérotation des versets"
            >
              {arabicEdition.basmala}
            </p>
          )}
          <article className="memorizer-ayah audio-verse active-verse">
            <span>{activeAyah}</span>
            {hidden ? (
              <p className="status-message">Texte caché. Essaie de réciter le verset de mémoire.</p>
            ) : (
              <>
                <p className="arabic-text" lang="ar" dir="rtl">{currentArabicAyah.text}</p>
                {currentFrenchAyah
                  ? <p className="french-text">{currentFrenchAyah.text}</p>
                  : <p className="status-message error-message">Traduction française indisponible.</p>}
              </>
            )}
          </article>

          <div className="memorizer-actions">
            <button className="gold-button" type="button" onClick={listen} disabled={audioLoading}>
              {audioLoading ? 'Chargement de l’audio...' : playing ? 'Pause' : 'Écouter'}
            </button>
            <button className="secondary-button" type="button" onClick={() => setHidden((value) => !value)}>
              {hidden ? 'Afficher le texte' : 'Cacher le texte'}
            </button>
            <button className="secondary-button" type="button" onClick={rememberAyah}>
              Je l’ai retenu
            </button>
          </div>

          {allowRepeat && (
            <label className="repeat-control">
              <input
                type="checkbox"
                checked={repeatAudio}
                onChange={(event) => setRepeatAudio(event.target.checked)}
              />
              <span>Répéter la sourate en boucle</span>
            </label>
          )}

          {surahAudio && (
            <audio
              ref={audioRef}
              src={surahAudio.audioUrl}
              preload="metadata"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={handleAudioEnded}
              onLoadedMetadata={playPendingAyah}
              onTimeUpdate={handleTimeUpdate}
              onError={() => setAudioError('La piste audio ne répond pas. Réessaie plus tard.')}
            />
          )}
          {audioError && <p className="status-message error-message" role="alert">{audioError}</p>}
        </>
      )}
    </section>
  )
}

export default QuranMemorizer
