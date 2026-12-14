import frenchNames from '../data/names99.json'

const BASE_URL = 'https://api.aladhan.com/v1'
const CACHE_KEY = 'nouria.cache.names99'

function validateNames(names) {
  const numbers = new Set(names.map((name) => name.number))
  const arabicNames = new Set(names.map((name) => name.name.trim()))
  const transliterations = new Set(names.map((name) => name.transliteration.trim().toLowerCase()))

  if (
    names.length !== 99
    || numbers.size !== 99
    || arabicNames.size !== 99
    || transliterations.size !== 99
    || Array.from({ length: 99 }, (_, index) => numbers.has(index + 1)).some((exists) => !exists)
  ) {
    throw new Error('La liste Aladhan ne contient pas exactement 99 Noms distincts.')
  }
}

export async function getNames99() {
  const translations = new Map(frenchNames.map((name) => [name.number, name]))

  if (frenchNames.length !== 99 || translations.size !== 99) {
    throw new Error('Le fichier names99.json doit contenir 99 numéros uniques.')
  }

  try {
    const response = await fetch(`${BASE_URL}/asmaAlHusna`)
    if (!response.ok) throw new Error(`Aladhan répond avec HTTP ${response.status}.`)
    const result = await response.json()
    if (result.code !== 200 || !Array.isArray(result.data)) {
      throw new Error('La réponse Aladhan pour les 99 Noms est invalide.')
    }

    validateNames(result.data)
    const names = result.data
      .slice()
      .sort((first, second) => first.number - second.number)
      .map((name) => ({
        ...name,
        ...translations.get(name.number),
      }))
    localStorage.setItem(CACHE_KEY, JSON.stringify(names))
    return names
  } catch (requestError) {
    const cachedValue = localStorage.getItem(CACHE_KEY)
    if (cachedValue) {
      const cachedNames = JSON.parse(cachedValue)
      validateNames(cachedNames)
      return cachedNames
    }
    if (requestError instanceof TypeError) {
      throw new Error('Impossible de joindre Aladhan pour charger les 99 Noms.')
    }
    throw requestError
  }
}
