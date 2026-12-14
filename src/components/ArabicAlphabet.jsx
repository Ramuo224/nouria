import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

const LETTERS = [
  { letter: 'ا', name: 'Alif', sound: 'ألف', forms: ['ا', 'ا', 'ـا', 'ـا'] },
  { letter: 'ب', name: 'Bâ', sound: 'باء', forms: ['ب', 'بـ', 'ـبـ', 'ـب'] },
  { letter: 'ت', name: 'Tâ', sound: 'تاء', forms: ['ت', 'تـ', 'ـتـ', 'ـت'] },
  { letter: 'ث', name: 'Thâ', sound: 'ثاء', forms: ['ث', 'ثـ', 'ـثـ', 'ـث'] },
  { letter: 'ج', name: 'Djîm', sound: 'جيم', forms: ['ج', 'جـ', 'ـجـ', 'ـج'] },
  { letter: 'ح', name: 'Hâ', sound: 'حاء', forms: ['ح', 'حـ', 'ـحـ', 'ـح'] },
  { letter: 'خ', name: 'Khâ', sound: 'خاء', forms: ['خ', 'خـ', 'ـخـ', 'ـخ'] },
  { letter: 'د', name: 'Dâl', sound: 'دال', forms: ['د', 'د', 'ـد', 'ـد'] },
  { letter: 'ذ', name: 'Dhâl', sound: 'ذال', forms: ['ذ', 'ذ', 'ـذ', 'ـذ'] },
  { letter: 'ر', name: 'Râ', sound: 'راء', forms: ['ر', 'ر', 'ـر', 'ـر'] },
  { letter: 'ز', name: 'Zây', sound: 'زاي', forms: ['ز', 'ز', 'ـز', 'ـز'] },
  { letter: 'س', name: 'Sîn', sound: 'سين', forms: ['س', 'سـ', 'ـسـ', 'ـس'] },
  { letter: 'ش', name: 'Chîn', sound: 'شين', forms: ['ش', 'شـ', 'ـشـ', 'ـش'] },
  { letter: 'ص', name: 'Sâd', sound: 'صاد', forms: ['ص', 'صـ', 'ـصـ', 'ـص'] },
  { letter: 'ض', name: 'Dâd', sound: 'ضاد', forms: ['ض', 'ضـ', 'ـضـ', 'ـض'] },
  { letter: 'ط', name: 'Tâ', sound: 'طاء', forms: ['ط', 'طـ', 'ـطـ', 'ـط'] },
  { letter: 'ظ', name: 'Zâ', sound: 'ظاء', forms: ['ظ', 'ظـ', 'ـظـ', 'ـظ'] },
  { letter: 'ع', name: 'Ayn', sound: 'عين', forms: ['ع', 'عـ', 'ـعـ', 'ـع'] },
  { letter: 'غ', name: 'Ghayn', sound: 'غين', forms: ['غ', 'غـ', 'ـغـ', 'ـغ'] },
  { letter: 'ف', name: 'Fâ', sound: 'فاء', forms: ['ف', 'فـ', 'ـفـ', 'ـف'] },
  { letter: 'ق', name: 'Qâf', sound: 'قاف', forms: ['ق', 'قـ', 'ـقـ', 'ـق'] },
  { letter: 'ك', name: 'Kâf', sound: 'كاف', forms: ['ك', 'كـ', 'ـكـ', 'ـك'] },
  { letter: 'ل', name: 'Lâm', sound: 'لام', forms: ['ل', 'لـ', 'ـلـ', 'ـل'] },
  { letter: 'م', name: 'Mîm', sound: 'ميم', forms: ['م', 'مـ', 'ـمـ', 'ـم'] },
  { letter: 'ن', name: 'Nûn', sound: 'نون', forms: ['ن', 'نـ', 'ـنـ', 'ـن'] },
  { letter: 'ه', name: 'Hâ', sound: 'هاء', forms: ['ه', 'هـ', 'ـهـ', 'ـه'] },
  { letter: 'و', name: 'Wâw', sound: 'واو', forms: ['و', 'و', 'ـو', 'ـو'] },
  { letter: 'ي', name: 'Yâ', sound: 'ياء', forms: ['ي', 'يـ', 'ـيـ', 'ـي'] },
]

const FORM_LABELS = ['Isolée', 'Début', 'Milieu', 'Fin']

function ArabicAlphabet({ mode = 'grid' }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [audioMessage, setAudioMessage] = useState('')
  const audioRef = useRef(null)

  useEffect(() => {
    return () => audioRef.current?.pause()
  }, [])

  function speakLetter(index) {
    audioRef.current?.pause()
    const audioUrl = `${import.meta.env.BASE_URL}audio/alphabet/${String(index + 1).padStart(2, '0')}.mp3`
    const audio = new Audio(audioUrl)
    audioRef.current = audio
    audio.onplaying = () => setAudioMessage('')
    audio.onended = () => setAudioMessage('')
    audio.onerror = () => {
      setAudioMessage('La lecture audio de cette lettre a échoué.')
    }
    audio.play().catch(() => {
      setAudioMessage('La lecture audio de cette lettre a échoué.')
    })
  }

  if (mode === 'forms') {
    const selectedLetter = LETTERS[selectedIndex]

    return (
      <section className="alphabet-lesson">
        <div className="letter-stepper">
          <button
            type="button"
            onClick={() => setSelectedIndex((index) => Math.max(0, index - 1))}
            disabled={selectedIndex === 0}
          >
            Précédente
          </button>
          <span>Lettre {selectedIndex + 1} sur {LETTERS.length}</span>
          <button
            type="button"
            onClick={() => setSelectedIndex((index) => Math.min(LETTERS.length - 1, index + 1))}
            disabled={selectedIndex === LETTERS.length - 1}
          >
            Suivante
          </button>
        </div>
        <article className="letter-focus">
          <p className="arabic-text" lang="ar" dir="rtl">{selectedLetter.letter}</p>
          <strong>{selectedLetter.name}</strong>
          <div className="letter-forms">
            {selectedLetter.forms.map((form, index) => (
              <div className="letter-form" key={FORM_LABELS[index]}>
                <span className="arabic-text" lang="ar" dir="rtl">{form}</span>
                <small>{FORM_LABELS[index]}</small>
              </div>
            ))}
          </div>
          <button className="secondary-button" type="button" onClick={() => speakLetter(selectedIndex)}>
            <Icon name="audio" size={18} />
            Écouter le nom
          </button>
        </article>
        {audioMessage && <p className="status-message" role="status">{audioMessage}</p>}
      </section>
    )
  }

  return (
    <section className="alphabet-lesson">
      <div className="arabic-alphabet-grid">
        {LETTERS.map((letter, index) => (
          <article className="alphabet-card" key={letter.letter}>
            <span className="arabic-text" lang="ar" dir="rtl">{letter.letter}</span>
            <strong>{letter.name}</strong>
            <button type="button" onClick={() => speakLetter(index)} aria-label={`Écouter ${letter.name}`}>
              <Icon name="audio" size={16} />
              Écouter
            </button>
          </article>
        ))}
      </div>
      {audioMessage && <p className="status-message" role="status">{audioMessage}</p>}
    </section>
  )
}

export default ArabicAlphabet
