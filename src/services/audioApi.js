import reciters from '../data/reciters.json'

const API_BASE_URL = 'https://api.alquran.cloud/v1'
const TIMED_AUDIO_API_URL = 'https://api.qurancdn.com/api/qdc/audio'
const TIMED_AUDIO_CACHE_PREFIX = 'nouria.cache.timed-audio.'

function parseVerseTimings(verseTimings, surahNumber) {
  if (!Array.isArray(verseTimings) || !verseTimings.length) {
    throw new Error('Repères de versets absents')
  }

  let previousTimestampTo = 0

  return verseTimings.map((timing, index) => {
    const numberInSurah = index + 1
    const timestampFrom = Number(timing.timestamp_from)
    const timestampTo = Number(timing.timestamp_to)

    if (
      timing.verse_key !== `${surahNumber}:${numberInSurah}`
      || !Number.isFinite(timestampFrom)
      || !Number.isFinite(timestampTo)
      || timestampFrom < previousTimestampTo
      || timestampTo <= timestampFrom
    ) {
      throw new Error('Repères de versets invalides')
    }

    previousTimestampTo = timestampTo
    return { numberInSurah, timestampFrom, timestampTo }
  })
}

function readCachedTimedAudio(cacheKey, surahNumber) {
  const cached = localStorage.getItem(cacheKey)
  if (!cached) return null

  try {
    const audioData = JSON.parse(cached)
    if (typeof audioData.audioUrl !== 'string') return null
    parseVerseTimings(
      audioData.verseTimings.map((timing) => ({
        verse_key: `${surahNumber}:${timing.numberInSurah}`,
        timestamp_from: timing.timestampFrom,
        timestamp_to: timing.timestampTo,
      })),
      surahNumber,
    )
    return audioData
  } catch {
    return null
  }
}

export function getReciters() {
  return reciters.filter((reciter) => reciter.available)
}

export function getReciterById(id) {
  return reciters.find((reciter) => reciter.id === id) || reciters[0]
}

export function getSurahAudioUrl(reciter, surahNumber) {
  if (!reciter.surahList.includes(Number(surahNumber))) return null
  return `${reciter.server}${String(surahNumber).padStart(3, '0')}.mp3`
}

export async function getVerseAudioUrls(surahNumber, edition) {
  const cacheKey = `nouria.cache.audio.${edition}.${surahNumber}`

  try {
    const response = await fetch(`${API_BASE_URL}/surah/${surahNumber}/${edition}`)
    if (!response.ok) throw new Error('Réponse audio invalide')

    const result = await response.json()
    const tracks = result.data.ayahs.map((ayah) => ({
      numberInSurah: ayah.numberInSurah,
      audio: ayah.audio,
    }))

    if (tracks.some((track) => !track.audio)) {
      throw new Error('Pistes audio par verset indisponibles')
    }

    localStorage.setItem(cacheKey, JSON.stringify(tracks))
    return tracks
  } catch {
    const cached = localStorage.getItem(cacheKey)
    if (cached) return JSON.parse(cached)
    throw new Error('Synchronisation audio par verset indisponible')
  }
}

export async function getContinuousSurahAudio(reciter, surahNumber) {
  const fallbackAudioUrl = getSurahAudioUrl(reciter, surahNumber)
  if (!fallbackAudioUrl) {
    throw new Error('Cette sourate n’est pas disponible avec cet imam.')
  }

  if (!reciter.timedAudioReciterId) {
    return {
      audioUrl: fallbackAudioUrl,
      verseTimings: [],
      notice: 'La lecture complète est disponible, mais le surlignage par verset n’est pas synchronisé pour cet imam.',
    }
  }

  const cacheKey = `${TIMED_AUDIO_CACHE_PREFIX}${reciter.timedAudioReciterId}.${surahNumber}`

  try {
    const response = await fetch(
      `${TIMED_AUDIO_API_URL}/reciters/${reciter.timedAudioReciterId}/audio_files?chapter_number=${surahNumber}&segments=true`,
    )
    if (!response.ok) throw new Error('Réponse de synchronisation invalide')

    const result = await response.json()
    const audioFile = result.audio_files?.find(
      (file) => file.chapter_id === Number(surahNumber),
    )
    if (typeof audioFile?.audio_url !== 'string') {
      throw new Error('Fichier audio continu indisponible')
    }

    const audioData = {
      audioUrl: audioFile.audio_url,
      verseTimings: parseVerseTimings(audioFile.verse_timings, surahNumber),
    }
    localStorage.setItem(cacheKey, JSON.stringify(audioData))
    return { ...audioData, notice: '' }
  } catch (requestError) {
    const cachedAudio = readCachedTimedAudio(cacheKey, surahNumber)
    if (cachedAudio) return { ...cachedAudio, notice: '' }

    return {
      audioUrl: fallbackAudioUrl,
      verseTimings: [],
      notice: `Synchronisation des versets indisponible (${requestError.message}). La sourate complète reste disponible.`,
    }
  }
}
