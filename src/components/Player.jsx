import { useEffect, useRef, useState } from 'react'

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

function Player({
  src,
  title,
  artist,
  repeat,
  speed,
  onRepeatChange,
  onSpeedChange,
  onPrevious,
  onNext,
  onTimeUpdate,
  onPlayingChange,
  playlist,
  onPlaylistTrackChange,
  currentVerse,
  verseCount,
}) {
  const audioRef = useRef(null)
  const shouldContinueRef = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [audioStatus, setAudioStatus] = useState('idle')
  const [dragging, setDragging] = useState(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const currentTrack = playlist?.[trackIndex]
  const audioSource = playlist ? currentTrack?.audio : src

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.playbackRate = speed
  }, [speed])

  useEffect(() => {
    setAudioStatus('idle')
    setPlaying(false)
    shouldContinueRef.current = false
    onPlayingChange?.(false)
    setCurrentTime(0)
    setDuration(0)
    setTrackIndex(0)
  }, [src, playlist])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !audioSource) return

    const shouldContinue = shouldContinueRef.current
    audio.load()
    setCurrentTime(0)
    setDuration(0)
    if (shouldContinue) {
      audio.play().catch(() => {
        setAudioStatus('error')
        setPlaying(false)
        shouldContinueRef.current = false
        onPlayingChange?.(false)
      })
    }
  }, [audioSource])

  useEffect(() => {
    if (currentTrack) onPlaylistTrackChange?.(currentTrack.numberInSurah)
  }, [currentTrack, onPlaylistTrackChange])

  useEffect(() => {
    if (!('mediaSession' in navigator)) return

    navigator.mediaSession.metadata = new MediaMetadata({ title, artist })
    navigator.mediaSession.setActionHandler('play', () => audioRef.current?.play())
    navigator.mediaSession.setActionHandler('pause', () => audioRef.current?.pause())
    navigator.mediaSession.setActionHandler('previoustrack', onPrevious)
    navigator.mediaSession.setActionHandler('nexttrack', onNext)
  }, [title, artist, onPrevious, onNext])

  async function togglePlayback() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      setAudioStatus('loading')
      shouldContinueRef.current = true
      try {
        await audio.play()
        setAudioStatus('ready')
        onPlayingChange?.(true)
      } catch {
        setAudioStatus('error')
        shouldContinueRef.current = false
      }
    } else {
      shouldContinueRef.current = false
      audio.pause()
      onPlayingChange?.(false)
    }
  }

  function seek(seconds) {
    const audio = audioRef.current
    if (!audio) return
    if (!duration) return
    const nextTime = Math.max(0, Math.min(duration, audio.currentTime + seconds))
    setCurrentTime(nextTime)
    setAudioStatus('seeking')
    audio.currentTime = nextTime
  }

  function handleTrackEnded() {
    if (!playlist?.length) {
      setPlaying(false)
      shouldContinueRef.current = false
      onPlayingChange?.(false)
      return
    }

    if (trackIndex < playlist.length - 1) {
      setTrackIndex((index) => index + 1)
      return
    }

    if (repeat) {
      setTrackIndex(0)
      return
    }

    setPlaying(false)
    shouldContinueRef.current = false
    onPlayingChange?.(false)
  }

  return (
    <div className="player">
      <audio
        ref={audioRef}
        src={audioSource}
        loop={repeat && !playlist}
        preload="metadata"
        onEnded={handleTrackEnded}
        onPlay={() => {
          setPlaying(true)
          shouldContinueRef.current = true
          onPlayingChange?.(true)
        }}
        onPause={() => {
          if (!audioRef.current?.ended) {
            setPlaying(false)
            shouldContinueRef.current = false
            onPlayingChange?.(false)
          }
        }}
        onLoadStart={() => setAudioStatus('loading')}
        onLoadedMetadata={(event) => {
          setDuration(event.currentTarget.duration)
          setAudioStatus('ready')
        }}
        onWaiting={() => setAudioStatus('loading')}
        onPlaying={() => setAudioStatus('ready')}
        onSeeking={() => setAudioStatus('seeking')}
        onSeeked={() => setAudioStatus('ready')}
        onError={() => setAudioStatus('error')}
        onTimeUpdate={(event) => {
          if (!dragging) {
            setCurrentTime(event.currentTarget.currentTime)
            onTimeUpdate?.(event.currentTarget.currentTime, event.currentTarget.duration)
          }
        }}
      />
      {playlist && currentTrack && (
        <p className="player-status">Verset {currentTrack.numberInSurah} sur {playlist.length}</p>
      )}
      {!playlist && currentVerse !== null && currentVerse !== undefined && verseCount && (
        <p className="player-status">Verset {currentVerse} sur {verseCount}</p>
      )}
      {audioStatus === 'loading' && <p className="player-status">Chargement de l'audio...</p>}
      {audioStatus === 'seeking' && <p className="player-status">Déplacement dans la sourate...</p>}
      {audioStatus === 'error' && <p className="player-status error-message">L'audio ne répond pas, réessaie.</p>}
      <button className="player-main-button" type="button" onClick={togglePlayback} aria-label={playing ? 'Pause' : 'Lecture'}>
        {playing ? 'Ⅱ' : '▶'}
      </button>
      <div className="player-progress">
        <span>{formatTime(currentTime)}</span>
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          disabled={!duration}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onInput={(event) => setCurrentTime(Number(event.target.value))}
          onChange={(event) => {
            const audio = audioRef.current
            if (!audio || !duration) return
            const nextTime = Number(event.target.value)
            setAudioStatus('seeking')
            audio.currentTime = nextTime
          }}
          aria-label="Progression audio"
        />
        <span>{formatTime(duration)}</span>
      </div>
      <div className="player-controls">
        <button type="button" onClick={onPrevious}>Précédent</button>
        <button type="button" onClick={() => seek(-10)}>-10 s</button>
        <button type="button" onClick={() => seek(10)}>+10 s</button>
        <button type="button" onClick={onNext}>Suivant</button>
      </div>
      <label className="repeat-control">
        <input type="checkbox" checked={repeat} onChange={(event) => onRepeatChange(event.target.checked)} />
        <span>Répéter la sourate</span>
      </label>
      <div className="speed-controls" aria-label="Vitesse de lecture">
        {[0.75, 1, 1.25].map((value) => (
          <button
            type="button"
            className={speed === value ? 'selected' : ''}
            key={value}
            onClick={() => onSpeedChange(value)}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Player
