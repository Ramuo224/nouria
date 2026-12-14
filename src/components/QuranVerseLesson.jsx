import { useEffect, useState } from 'react'
import { getSurah } from '../services/quranApi.js'
import SourceLinks from './SourceLinks.jsx'

function QuranVerseLesson() {
  const [surah, setSurah] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    getSurah(112)
      .then((result) => {
        if (!cancelled) setSurah(result)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const arabicEdition = surah?.[0]
  const frenchEdition = surah?.[1]

  return (
    <section className="quran-verse-lesson">
      <h3>Versets courts · sourate Al-Ikhlâs</h3>
      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {!surah && !error && <p className="status-message">Chargement du texte coranique...</p>}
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
            const frenchAyah = frenchEdition.ayahs.find(
              (item) => item.numberInSurah === ayah.numberInSurah,
            )

            return (
              <article className="audio-verse" key={ayah.number}>
                <span>{ayah.numberInSurah}</span>
                <p className="arabic-text" lang="ar" dir="rtl">{ayah.text}</p>
                {frenchAyah
                  ? <p className="french-text">{frenchAyah.text}</p>
                  : <p className="status-message error-message">Traduction française indisponible.</p>}
              </article>
            )
          })}
        </div>
      )}
      <p className="status-message">
        Le Coran invite à réciter avec tartîl, lentement et clairement. Cette indication générale ne remplace pas l’apprentissage des règles de tajwid avec une personne qualifiée.
      </p>
      <SourceLinks
        sources={[{
          label: 'Coran 73:4 — réciter avec tartîl',
          url: 'https://quran.com/73/4?translations=31',
        }]}
        label="Référence"
      />
    </section>
  )
}

export default QuranVerseLesson
