import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import GoldCard from '../components/GoldCard.jsx'
import { getSurah, getSurahs } from '../services/quranApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

function ReadQuran() {
  const { numero } = useParams()
  const navigate = useNavigate()
  const [surahs, setSurahs] = useState([])
  const [surah, setSurah] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [arabicSize, setArabicSize] = useState(() => readStorage('nouria.settings', {}).arabicSize || 28)
  const [showTranslation, setShowTranslation] = useState(() => readStorage('nouria.settings', {}).showTranslation ?? true)
  const [bookmarks, setBookmarks] = useState(() => readStorage('nouria.bookmarks', []))

  useEffect(() => {
    if (numero) return

    setLoading(true)
    getSurahs()
      .then(setSurahs)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [numero])

  useEffect(() => {
    if (!numero) {
      setSurah(null)
      return
    }

    setLoading(true)
    setError('')
    getSurah(Number(numero))
      .then(setSurah)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [numero])

  function saveSettings(nextSize, nextTranslation) {
    const settings = readStorage('nouria.settings', {})
    writeStorage('nouria.settings', {
      ...settings,
      arabicSize: nextSize,
      showTranslation: nextTranslation,
    })
  }

  function changeArabicSize(change) {
    const nextSize = Math.max(26, Math.min(32, arabicSize + change))
    setArabicSize(nextSize)
    saveSettings(nextSize, showTranslation)
  }

  function toggleTranslation() {
    const nextTranslation = !showTranslation
    setShowTranslation(nextTranslation)
    saveSettings(arabicSize, nextTranslation)
  }

  function toggleBookmark(ayahNumber) {
    const bookmark = `${numero}:${ayahNumber}`
    const nextBookmarks = bookmarks.includes(bookmark)
      ? bookmarks.filter((item) => item !== bookmark)
      : [...bookmarks, bookmark]
    setBookmarks(nextBookmarks)
    writeStorage('nouria.bookmarks', nextBookmarks)
  }

  function saveLastRead(ayahNumber) {
    writeStorage('nouria.lastRead', {
      surah: Number(numero),
      ayah: ayahNumber,
    })
  }

  if (numero) {
    const arabicEdition = surah?.[0]
    const frenchEdition = surah?.[1]
    const surahTitle = arabicEdition?.englishName || ''
    const ayahs = arabicEdition?.ayahs || []
    const frenchAyahs = frenchEdition?.ayahs || []
    const nextSurah = Number(numero) < 114 ? Number(numero) + 1 : 1

    return (
      <main className="page">
        <Header title={surahTitle ? `Sourate ${surahTitle}` : 'Lire le Coran'} icon="🔖" />
        {loading && <p className="status-message">Chargement...</p>}
        {error && <p className="status-message error-message">{error}</p>}
        {surah && (
          <>
            <div className="quran-settings">
              <button type="button" onClick={() => changeArabicSize(-2)}>A-</button>
              <button type="button" onClick={() => changeArabicSize(2)}>A+</button>
              <label className="translation-toggle">
                <span>Traduction</span>
                <input type="checkbox" checked={showTranslation} onChange={toggleTranslation} />
              </label>
            </div>
            {arabicEdition?.name && <p className="surah-arabic-name">{arabicEdition.name}</p>}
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
            {ayahs.map((ayah) => {
              const bookmark = `${numero}:${ayah.numberInSurah}`
              const frenchAyah = frenchAyahs.find((item) => item.numberInSurah === ayah.numberInSurah)

              return (
                <article
                  className="ayah-card"
                  key={ayah.number}
                  onClick={() => saveLastRead(ayah.numberInSurah)}
                >
                  <div className="ayah-header">
                    <span className="ayah-number">{ayah.numberInSurah}</span>
                    <button
                      type="button"
                      className={bookmarks.includes(bookmark) ? 'bookmark-button selected' : 'bookmark-button'}
                      onClick={(event) => {
                        event.stopPropagation()
                        toggleBookmark(ayah.numberInSurah)
                      }}
                      aria-label={bookmarks.includes(bookmark) ? 'Retirer le signet' : 'Ajouter un signet'}
                    >
                      🔖
                    </button>
                  </div>
                  <p className="arabic-text" style={{ fontSize: `${arabicSize}px` }}>{ayah.text}</p>
                  {showTranslation && frenchAyah && (
                    <p className="french-text">{frenchAyah.text}</p>
                  )}
                </article>
              )
            })}
            <button className="gold-button" type="button" onClick={() => navigate(`/coran/lire/${nextSurah}`)}>
              Sourate suivante
            </button>
          </>
        )}
      </main>
    )
  }

  const filteredSurahs = surahs.filter((surahItem) => {
    const query = search.trim().toLowerCase()
    return !query
      || String(surahItem.number).includes(query)
      || surahItem.englishName.toLowerCase().includes(query)
      || surahItem.englishNameTranslation.toLowerCase().includes(query)
  })

  return (
    <main className="page">
      <Header title="Lire le Coran" icon="🔖" />
      <input
        className="search-input"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Nom ou numéro de la sourate"
      />
      {loading && <p className="status-message">Chargement...</p>}
      {error && <p className="status-message error-message">{error}</p>}
      {filteredSurahs.map((surahItem) => (
        <GoldCard
          key={surahItem.number}
          title={`${surahItem.number}. Sourate ${surahItem.englishName}`}
          subtitle={`${surahItem.englishNameTranslation} · ${surahItem.numberOfAyahs} versets · ${surahItem.revelationType === 'Meccan' ? 'Mecquoise' : 'Médinoise'}`}
          icon={String(surahItem.number).padStart(3, '0')}
          onClick={() => navigate(`/coran/lire/${surahItem.number}`)}
        />
      ))}
    </main>
  )
}

export default ReadQuran
