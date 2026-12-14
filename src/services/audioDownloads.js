import { readStorage, writeStorage } from './storage.js'

const CACHE_NAME = 'nouria-audio-downloads-v1'
const STORAGE_KEY = 'nouria.audioDownloads'

export function getAudioDownloads() {
  const downloads = readStorage(STORAGE_KEY, [])
  return Array.isArray(downloads)
    ? downloads.filter((item) => item && typeof item.audioUrl === 'string')
    : []
}

export async function downloadSurahAudio(download) {
  if (!('caches' in globalThis)) {
    throw new Error('Les téléchargements hors ligne ne sont pas pris en charge par ce navigateur.')
  }

  const response = await fetch(download.audioUrl)
  if (!response.ok) {
    throw new Error(`Le serveur audio répond avec HTTP ${response.status}.`)
  }

  const cache = await caches.open(CACHE_NAME)
  await cache.put(download.audioUrl, response)
  const downloads = getAudioDownloads().filter(
    (item) => item.audioUrl !== download.audioUrl,
  )
  const nextDownloads = [download, ...downloads]
  writeStorage(STORAGE_KEY, nextDownloads)
  return nextDownloads
}

export async function getDownloadedAudioUrl(audioUrl) {
  if (!('caches' in globalThis)) return null

  const cache = await caches.open(CACHE_NAME)
  const response = await cache.match(audioUrl, { ignoreVary: true })
  if (!response) return null

  return URL.createObjectURL(await response.blob())
}

export async function removeAudioDownload(audioUrl) {
  if (!('caches' in globalThis)) {
    throw new Error('Les téléchargements hors ligne ne sont pas pris en charge par ce navigateur.')
  }

  const cache = await caches.open(CACHE_NAME)
  await cache.delete(audioUrl)
  const nextDownloads = getAudioDownloads().filter(
    (item) => item.audioUrl !== audioUrl,
  )
  writeStorage(STORAGE_KEY, nextDownloads)
  return nextDownloads
}
