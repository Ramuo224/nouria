import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import GoldCard from '../components/GoldCard.jsx'
import { getReciters, getSurahAudioUrl } from '../services/audioApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

function ChooseReciter() {
  const navigate = useNavigate()
  const reciters = useMemo(() => getReciters(), [])
  const [selectedId, setSelectedId] = useState(() => readStorage('nouria.reciter', reciters[0]?.id))
  const [search, setSearch] = useState('')
  const [playingId, setPlayingId] = useState('')
  const previewRef = useRef(null)
  const previewTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      previewRef.current?.pause()
      window.clearTimeout(previewTimerRef.current)
    }
  }, [])

  function chooseReciter(reciter) {
    setSelectedId(reciter.id)
    writeStorage('nouria.reciter', reciter.id)
    navigate('/coran/ecouter')
  }

  function playPreview(reciter, event) {
    event.stopPropagation()
    const url = getSurahAudioUrl(reciter, 1)
    if (!url) return

    if (playingId === reciter.id) {
      previewRef.current?.pause()
      window.clearTimeout(previewTimerRef.current)
      setPlayingId('')
      return
    }

    previewRef.current?.pause()
    window.clearTimeout(previewTimerRef.current)
    const audio = new Audio(url)
    audio.preload = 'metadata'
    previewRef.current = audio
    setPlayingId(reciter.id)
    audio.play().catch(() => setPlayingId(''))
    previewTimerRef.current = window.setTimeout(() => {
      audio.pause()
      setPlayingId('')
    }, 10000)
  }

  const filteredReciters = reciters.filter((reciter) =>
    reciter.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <main className="page">
      <Header title="Choisir ton Imam" icon="⌕" />
      <input
        className="search-input"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Rechercher un réciteur"
      />
      {filteredReciters.map((reciter) => (
        <div className="reciter-card" key={reciter.id} onClick={() => chooseReciter(reciter)}>
          <GoldCard
            title={reciter.name}
            subtitle={reciter.style}
            icon="◎"
            active={selectedId === reciter.id}
          />
          <button
            className="reciter-play"
            type="button"
            onClick={(event) => playPreview(reciter, event)}
            aria-label={`Écouter un extrait de ${reciter.name}`}
          >
            {playingId === reciter.id ? 'Ⅱ' : '▶'}
          </button>
        </div>
      ))}
    </main>
  )
}

export default ChooseReciter
