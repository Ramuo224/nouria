const BASE_URL = 'https://api.alquran.cloud/v1'
const SURAH_CACHE_KEY = 'nouria.cache.surahs'
const SURAH_DATA_CACHE_PREFIX = 'nouria.cache.surah.'
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'

function normalizeSurahData(data, numero) {
  if (!Array.isArray(data) || numero === 1 || numero === 9) return data

  const arabicEdition = data.find(
    (edition) => edition.edition?.identifier === 'quran-uthmani',
  )
  const firstAyah = arabicEdition?.ayahs?.find((ayah) => ayah.numberInSurah === 1)

  if (firstAyah?.text.startsWith(BASMALA)) {
    firstAyah.text = firstAyah.text.slice(BASMALA.length).trimStart()
    arabicEdition.basmala = BASMALA
  }

  return data
}

export async function getSurahs() {
  try {
    const response = await fetch(`${BASE_URL}/surah`)
    if (!response.ok) throw new Error('Réponse API invalide')
    const result = await response.json()
    localStorage.setItem(SURAH_CACHE_KEY, JSON.stringify(result.data))
    return result.data
  } catch {
    const cached = localStorage.getItem(SURAH_CACHE_KEY)
    if (cached) return JSON.parse(cached)
    throw new Error('Pas de connexion, réessaie')
  }
}

export async function getSurah(numero) {
  const cacheKey = `${SURAH_DATA_CACHE_PREFIX}${numero}`

  try {
    const response = await fetch(
      `${BASE_URL}/surah/${numero}/editions/quran-uthmani,fr.hamidullah`,
    )
    if (!response.ok) throw new Error('Réponse API invalide')
    const result = await response.json()
    const data = normalizeSurahData(result.data, numero)
    localStorage.setItem(cacheKey, JSON.stringify(data))
    return data
  } catch {
    const cached = localStorage.getItem(cacheKey)
    if (cached) {
      const data = normalizeSurahData(JSON.parse(cached), numero)
      localStorage.setItem(cacheKey, JSON.stringify(data))
      return data
    }
    throw new Error('Pas de connexion, réessaie')
  }
}

export async function getAyah(reference) {
  const cacheKey = `nouria.cache.ayah.${reference}`

  try {
    const response = await fetch(
      `${BASE_URL}/ayah/${reference}/editions/quran-uthmani,fr.hamidullah`,
    )
    if (!response.ok) throw new Error('Réponse API invalide')
    const result = await response.json()
    localStorage.setItem(cacheKey, JSON.stringify(result.data))
    return result.data
  } catch {
    const cached = localStorage.getItem(cacheKey)
    if (cached) return JSON.parse(cached)
    throw new Error('Pas de connexion, réessaie')
  }
}
