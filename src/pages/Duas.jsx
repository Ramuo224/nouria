import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header.jsx'
import Icon from '../components/Icon.jsx'
import hadeethDuas from '../data/hadeethDuas.json'
import quranDuas from '../data/quranDuas.json'
import { getSurah } from '../services/quranApi.js'
import { readStorage, writeStorage } from '../services/storage.js'

const quranSurahNumbers = [...new Set(quranDuas.map((dua) => dua.surah))]
const categories = [...new Set([
  ...quranDuas.map((dua) => dua.category),
  ...hadeethDuas.map((dua) => dua.category),
])].sort((first, second) => first.localeCompare(second, 'fr'))
const totalDuas = quranDuas.length + hadeethDuas.length
const featuredDuas = [
  { id: 'hadith-3008', title: 'Du matin', icon: 'sun' },
  { id: 'hadith-3008', title: 'Du soir', icon: 'moon' },
  { id: 'quran-2-255', title: 'Ayat Al-Kursi', icon: 'book' },
  { id: 'hadith-bukhari-6369', title: 'Doua cœur brisé', icon: 'heart-crack' },
  { id: 'quran-21-87', title: 'Doua Younous', icon: 'sparkle' },
]

function getAyahRangeText(edition, firstAyah, lastAyah) {
  const ayahs = edition?.ayahs.filter(
    (ayah) => ayah.numberInSurah >= firstAyah && ayah.numberInSurah <= lastAyah,
  )

  if (!ayahs || ayahs.length !== lastAyah - firstAyah + 1) return ''
  return ayahs.map((ayah) => ayah.text).join(' ')
}

function Duas() {
  const [surahs, setSurahs] = useState({})
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [retryCount, setRetryCount] = useState(0)
  const [favorites, setFavorites] = useState(() => readStorage('nouria.favDuas', []))
  const [counts, setCounts] = useState(() => readStorage('nouria.duaCounts', {}))
  const [copyMessage, setCopyMessage] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedFeaturedDua, setSelectedFeaturedDua] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function loadSurahs() {
      setIsLoading(true)
      setError('')

      try {
        const nextSurahs = {}
        const batchSize = 6

        for (let index = 0; index < quranSurahNumbers.length; index += batchSize) {
          const batch = quranSurahNumbers.slice(index, index + batchSize)
          const results = await Promise.all(
            batch.map(async (surahNumber) => [surahNumber, await getSurah(surahNumber)]),
          )

          if (cancelled) return

          for (const [surahNumber, result] of results) {
            nextSurahs[surahNumber] = result
          }
          setSurahs((current) => ({ ...current, ...nextSurahs }))
        }
      } catch (requestError) {
        if (!cancelled) setError(requestError.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadSurahs()
    return () => {
      cancelled = true
    }
  }, [retryCount])

  const items = useMemo(() => {
    const quranItems = quranDuas.flatMap((dua) => {
      const editions = surahs[dua.surah]
      if (!editions) return []

      const lastAyah = dua.endAyah || dua.ayah
      const arabic = getAyahRangeText(editions[0], dua.ayah, lastAyah)
      const french = getAyahRangeText(editions[1], dua.ayah, lastAyah)
      if (!arabic || !french) return []

      const reference = dua.ayah === lastAyah
        ? `${dua.surah}:${dua.ayah}`
        : `${dua.surah}:${dua.ayah}-${lastAyah}`

      return [{
        ...dua,
        arabic,
        french,
        reference,
        sourceType: 'quran',
        sourceLabel: `Coran ${reference} · Traduction de Muhammad Hamidullah`,
        sourceUrl: `https://quran.com/${dua.surah}/${dua.ayah}`,
      }]
    })

    const hadithItems = hadeethDuas.map((dua) => ({
      ...dua,
      sourceType: 'hadith',
      sourceLabel: `${dua.attribution} · ${dua.grade} · ${dua.source}`,
    }))

    return [...quranItems, ...hadithItems]
  }, [surahs])

  const filteredItems = items.filter((item) => {
    const matchesSource = sourceFilter === 'all' || item.sourceType === sourceFilter
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    const searchText = `${item.title} ${item.arabic} ${item.french}`.toLocaleLowerCase('fr')
    return matchesSource && matchesCategory && searchText.includes(search.toLocaleLowerCase('fr'))
  })
  const displayedItems = selectedFeaturedDua
    ? items.filter((item) => item.id === selectedFeaturedDua.id)
    : filteredItems

  function selectFeaturedDua(dua) {
    setSelectedFeaturedDua((selected) => (
      selected?.title === dua.title ? null : dua
    ))
    setSourceFilter('all')
    setCategoryFilter('all')
    setSearch('')
  }

  function toggleFavorite(id) {
    const nextFavorites = favorites.includes(id)
      ? favorites.filter((favorite) => favorite !== id)
      : [...favorites, id]
    setFavorites(nextFavorites)
    writeStorage('nouria.favDuas', nextFavorites)
  }

  function countRepeat(id) {
    const nextCounts = { ...counts, [id]: (counts[id] || 0) + 1 }
    setCounts(nextCounts)
    writeStorage('nouria.duaCounts', nextCounts)
  }

  async function copyDua(arabic, french, sourceLabel, sourceUrl) {
    try {
      await navigator.clipboard.writeText(`${arabic}\n${french}\n${sourceLabel}\n${sourceUrl}`)
      setCopyMessage('Invocation copiée.')
    } catch {
      setCopyMessage('Copie indisponible dans ce navigateur.')
    }
  }

  return (
    <main className="page">
      <Header title="Invocations et rappels" icon="heart" />
      <p className="dua-intro">
        {totalDuas} contenus référencés : {quranDuas.length} passages du Coran et {hadeethDuas.length} hadiths authentiques
        rapportés par Al-Bukhârî ou Muslim. Les références de chaque passage et invocation sont indiquées sur leur fiche.
      </p>

      <section className="dua-featured" aria-label="Invocations à découvrir">
        {featuredDuas.map((dua) => {
          const isSelected = selectedFeaturedDua?.title === dua.title

          return (
            <button
              className={isSelected ? 'dua-featured-button selected' : 'dua-featured-button'}
              type="button"
              key={dua.title}
              onClick={() => selectFeaturedDua(dua)}
              aria-pressed={isSelected}
            >
              <Icon className="dua-featured-icon" name={dua.icon} size={22} />
              <span>{dua.title}</span>
            </button>
          )
        })}
      </section>

      <div className="dua-filters">
        <label>
          Source
          <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
            <option value="all">Toutes les sources</option>
            <option value="quran">Coran</option>
            <option value="hadith">Hadiths</option>
          </select>
        </label>
        <label>
          Catégorie
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="all">Toutes les catégories</option>
            {categories.map((category) => (
              <option value={category} key={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          Rechercher
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Mot ou expression"
          />
        </label>
      </div>

      {selectedFeaturedDua && (
        <button className="dua-show-all" type="button" onClick={() => setSelectedFeaturedDua(null)}>
          Afficher toutes les invocations
        </button>
      )}
      <p className="dua-results-count">{displayedItems.length} résultat(s) affiché(s).</p>
      {isLoading && <p className="status-message">Chargement des passages coraniques vérifiés...</p>}
      {error && (
        <div className="status-message error-message" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Réessayer
          </button>
        </div>
      )}
      {copyMessage && <p className="status-message" role="status">{copyMessage}</p>}

      <div className="duas-grid">
        {displayedItems.map((dua) => {
          const isFavorite = favorites.includes(dua.id)
          const title = selectedFeaturedDua?.id === dua.id ? selectedFeaturedDua.title : dua.title

          return (
            <article className="dua-card" key={dua.id}>
              <div className="dua-card-heading">
                <h2>{title}</h2>
                <button
                  type="button"
                  className={isFavorite ? 'dua-favorite selected' : 'dua-favorite'}
                  onClick={() => toggleFavorite(dua.id)}
                  aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                >
                  <Icon name="heart" size={20} />
                </button>
              </div>
              <small className="dua-category">{dua.category}</small>
              <p className="arabic-text dua-arabic" lang="ar" dir="rtl">{dua.arabic}</p>
              <p className="french-text">{dua.french}</p>
              <small className="dua-source">
                {dua.sourceLabel}
                <a href={dua.sourceUrl} target="_blank" rel="noreferrer">
                  Consulter la référence exacte
                </a>
              </small>
              <div className="dua-actions">
                <button
                  type="button"
                  onClick={() => copyDua(dua.arabic, dua.french, dua.sourceLabel, dua.sourceUrl)}
                >
                  Copier
                </button>
                <button type="button" onClick={() => countRepeat(dua.id)}>
                  Compter · {counts[dua.id] || 0}
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {!displayedItems.length && !isLoading && (
        <p className="status-message">Aucun contenu ne correspond à ces filtres.</p>
      )}
    </main>
  )
}

export default Duas
