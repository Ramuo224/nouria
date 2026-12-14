import { useState } from 'react'
import ArabicAlphabet from '../components/ArabicAlphabet.jsx'
import GoldCard from '../components/GoldCard.jsx'
import Header from '../components/Header.jsx'
import QuranMemorizer from '../components/QuranMemorizer.jsx'
import QuranVerseLesson from '../components/QuranVerseLesson.jsx'
import SourceLinks from '../components/SourceLinks.jsx'
import kidsQuiz from '../data/kidsQuiz.json'
import kidsStories from '../data/kidsStories.json'
import practiceContent from '../data/practice.json'
import { readStorage, writeStorage } from '../services/storage.js'

const LEARNING_ACTIVITIES = [
  { id: 'alphabet', title: 'Apprendre l’alphabet arabe', subtitle: 'Les 28 lettres, leur nom et leur écoute.', icon: 'ا' },
  { id: 'letters', title: 'Apprendre les lettres', subtitle: 'Les formes isolée, début, milieu et fin.', icon: 'ب' },
  { id: 'words', title: 'Apprendre les mots', subtitle: 'Premiers mots simples, lettre par lettre.', icon: 'ك' },
  { id: 'verses', title: 'Apprendre les versets', subtitle: 'Versets courts et repère de récitation référencé.', icon: '۞' },
  { id: 'fatiha', title: 'Mémoriser Sourate Al-Fatiha', subtitle: 'Écouter, cacher le texte et se tester.', icon: '١' },
  { id: 'small-surahs', title: 'Mémoriser les petites sourates', subtitle: 'Al-Ikhlâs, Al-Falaq et An-Nas.', icon: '٢' },
]

const EXTRA_ACTIVITIES = [
  { id: 'prayer', title: 'Apprendre la prière en jeu', subtitle: 'Repères de base avec références.', icon: '☾' },
  { id: 'wudu', title: 'Apprendre les ablutions en jeu', subtitle: 'Huit étapes avec références.', icon: '♧' },
  { id: 'stories', title: 'Histoires des prophètes', subtitle: 'Résumés fondés sur des passages du Coran.', icon: '▤' },
  { id: 'quiz', title: 'Quiz rigolo', subtitle: 'Trois questions avec leurs références.', icon: '?' },
  { id: 'coloring', title: 'Coloriage mosquée', subtitle: 'Choisis une couleur et touche le dessin ou une zone.', icon: '✦' },
  { id: 'song', title: 'Chanson et Coran', subtitle: 'Écoute des sourates courtes en boucle.', icon: '♫' },
]

const BASIC_WORDS = [
  { arabic: 'باب', french: 'Porte' },
  { arabic: 'بيت', french: 'Maison' },
  { arabic: 'قلم', french: 'Stylo' },
  { arabic: 'ماء', french: 'Eau' },
]

const COLORS = ['#d4af37', '#f0d78c', '#67a985', '#83b8d3', '#b98965', '#ffffff']

function isValidatedQuiz(item) {
  return item.validated
    && item.question.trim()
    && Array.isArray(item.choices)
    && item.choices.length === 3
    && item.choices.every((choice) => typeof choice === 'string' && choice.trim())
    && Number.isInteger(item.correctAnswer)
    && item.correctAnswer >= 0
    && item.correctAnswer < 3
    && item.source.trim()
    && Array.isArray(item.sources)
    && item.sources.length > 0
}

function StoryExamples() {
  const readyStories = kidsStories.filter(
    (story) => story.validated && story.content.trim() && story.source.trim(),
  )
  const [selectedStoryId, setSelectedStoryId] = useState(null)
  const selectedStory = readyStories.find((story) => story.id === selectedStoryId)

  return (
    <section className="kids-examples">
      {readyStories.length ? (
        <>
          <div className="kids-example-list">
            {readyStories.map((story) => (
              <button
                type="button"
                className="secondary-button"
                key={story.id}
                onClick={() => setSelectedStoryId(story.id)}
              >
                {story.title}
              </button>
            ))}
          </div>
          {selectedStory && (
            <article className="kids-content-card">
              <h3>{selectedStory.title}</h3>
              <p>{selectedStory.content}</p>
              <small>{selectedStory.source}</small>
              <SourceLinks sources={selectedStory.sources} label="Lire les passages cités" />
            </article>
          )}
        </>
      ) : (
        <>
          <p className="status-message">
            Les exemples restent cachés jusqu’à validation de leur texte et de leur source.
          </p>
          <div className="kids-draft-list">
            {kidsStories.map((story) => (
              <article className="kids-draft-card" key={story.id}>
                <strong>{story.title}</strong>
                <small>Exemple à valider</small>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

function QuizGame() {
  const questions = kidsQuiz.filter(isValidatedQuiz)
  const allQuestionsValidated = questions.length === 3 && questions.length === kidsQuiz.length
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedChoice, setSelectedChoice] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [message, setMessage] = useState('')

  if (!allQuestionsValidated) {
    return (
      <section className="kids-examples">
        <p className="status-message">
          Le quiz restera verrouillé jusqu’à la validation de chaque question, de ses trois choix et de sa source.
        </p>
        <div className="kids-draft-list">
          {kidsQuiz.map((question, index) => (
            <article className="kids-draft-card" key={question.id}>
              <strong>Question {index + 1}</strong>
              <small>Exemple à valider</small>
            </article>
          ))}
        </div>
      </section>
    )
  }

  if (finished) {
    const stars = Math.round((score / questions.length) * 5)
    return (
      <section className="kids-quiz-result" aria-live="polite">
        <h3>Quiz terminé !</h3>
        <p>{score} bonne(s) réponse(s) sur {questions.length}</p>
        <p className="kids-stars" aria-label={`${stars} étoiles`}>{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</p>
        <button
          className="gold-button"
          type="button"
          onClick={() => {
            setQuestionIndex(0)
            setSelectedChoice(null)
            setScore(0)
            setFinished(false)
            setMessage('')
          }}
        >
          Rejouer
        </button>
      </section>
    )
  }

  const question = questions[questionIndex]

  function checkAnswer() {
    if (selectedChoice === null) {
      setMessage('Choisis une réponse avant de continuer.')
      return
    }

    const nextScore = score + (selectedChoice === question.correctAnswer ? 1 : 0)
    setScore(nextScore)
    if (questionIndex === questions.length - 1) {
      setFinished(true)
      return
    }

    setQuestionIndex((index) => index + 1)
    setSelectedChoice(null)
    setMessage('')
  }

  return (
    <section className="kids-quiz">
      <p className="kids-quiz-progress">Question {questionIndex + 1} sur {questions.length}</p>
      <h3>{question.question}</h3>
      <div className="kids-quiz-choices">
        {question.choices.map((choice, index) => (
          <button
            type="button"
            className={selectedChoice === index ? 'secondary-button selected' : 'secondary-button'}
            key={`${question.id}-${choice}`}
            onClick={() => setSelectedChoice(index)}
            aria-pressed={selectedChoice === index}
          >
            {choice}
          </button>
        ))}
      </div>
      <SourceLinks sources={question.sources} label="Référence de la question" />
      {message && <p className="status-message" role="status">{message}</p>}
      <button className="gold-button" type="button" onClick={checkAnswer}>
        {questionIndex === questions.length - 1 ? 'Voir mon score' : 'Question suivante'}
      </button>
    </section>
  )
}

function ColoringActivity() {
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [zoneColors, setZoneColors] = useState({})

  function paintZone(zone) {
    setZoneColors((colors) => ({ ...colors, [zone]: selectedColor }))
  }

  function colorableZone(zone, colorKey, children) {
    return (
      <g
        role="button"
        tabIndex="0"
        aria-label={`Colorier ${zone}`}
        aria-pressed={Boolean(zoneColors[colorKey])}
        style={{ cursor: 'pointer', touchAction: 'manipulation' }}
        onClick={() => paintZone(colorKey)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            paintZone(colorKey)
          }
        }}
      >
        {children}
      </g>
    )
  }

  return (
    <section className="mosque-coloring">
      <p>Touche une partie du dessin pour la colorier.</p>
      <div className="color-palette" aria-label="Palette de couleurs">
        {COLORS.map((color) => (
          <button
            type="button"
            className={selectedColor === color ? 'color-swatch selected' : 'color-swatch'}
            key={color}
            style={{ backgroundColor: color }}
            onClick={() => setSelectedColor(color)}
            aria-label={`Choisir la couleur ${color}`}
            aria-pressed={selectedColor === color}
          />
        ))}
      </div>
      <div className="coloring-zone-controls" aria-label="Colorier une partie">
        {[
          ['building', 'le bâtiment'],
          ['dome', 'le dôme'],
          ['leftMinaret', 'le minaret gauche'],
          ['rightMinaret', 'le minaret droit'],
          ['door', 'la porte'],
        ].map(([key, label]) => (
          <button
            className="secondary-button"
            type="button"
            key={key}
            onClick={() => paintZone(key)}
          >
            Colorier {label}
          </button>
        ))}
      </div>
      <svg className="mosque-coloring-svg" viewBox="0 0 320 230" role="group" aria-label="Dessin à colorier d’une mosquée">
        <rect x="10" y="10" width="300" height="210" rx="20" fill="var(--green-900)" stroke="var(--gold-500)" strokeWidth="3" />
        {colorableZone('bâtiment', 'building', (
          <rect x="55" y="126" width="210" height="75" rx="8" fill={zoneColors.building || 'var(--cream)'} stroke="var(--gold-500)" strokeWidth="3" />
        ))}
        {colorableZone('dôme', 'dome', (
          <path d="M92 126 C92 57 228 57 228 126 Z" fill={zoneColors.dome || 'var(--gold-300)'} stroke="var(--gold-500)" strokeWidth="3" />
        ))}
        {colorableZone('minaret gauche', 'leftMinaret', (
          <path d="M34 77 H62 V201 H34 Z M29 77 L48 48 L67 77 Z" fill={zoneColors.leftMinaret || 'var(--cream)'} stroke="var(--gold-500)" strokeWidth="3" />
        ))}
        {colorableZone('minaret droit', 'rightMinaret', (
          <path d="M258 77 H286 V201 H258 Z M253 77 L272 48 L291 77 Z" fill={zoneColors.rightMinaret || 'var(--cream)'} stroke="var(--gold-500)" strokeWidth="3" />
        ))}
        {colorableZone('porte', 'door', (
          <path d="M137 201 V166 C137 139 183 139 183 166 V201 Z" fill={zoneColors.door || 'var(--green-700)'} stroke="var(--gold-500)" strokeWidth="3" />
        ))}
        <path d="M147 88 C147 73 165 66 177 76 C163 75 153 85 154 99 C150 96 147 92 147 88 Z" fill="var(--gold-500)" />
      </svg>
      <button
        className="secondary-button"
        type="button"
        onClick={() => setZoneColors({})}
      >
        Recommencer le coloriage
      </button>
    </section>
  )
}

function KidsPracticeActivity({ activityId }) {
  const practiceId = activityId === 'wudu' ? 'ablutions' : 'salat'
  const practice = practiceContent.find((item) => item.id === practiceId)
  const [checkedSteps, setCheckedSteps] = useState(() => {
    const savedSteps = readStorage(`nouria.kids.${practiceId}`, [])
    return Array.isArray(savedSteps) ? savedSteps.filter(Number.isInteger) : []
  })
  const [order, setOrder] = useState(() => (
    practice?.content?.map((text, index) => ({ id: index, text })).reverse() || []
  ))
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [resultMessage, setResultMessage] = useState('')

  if (
    !practice?.validated
    || !practice.source?.trim()
    || !practice.content.length
    || !practice.content.every((step) => typeof step === 'string' && step.trim())
  ) {
    return (
      <p className="status-message">
        Cette activité attend des étapes et une source vérifiées dans practice.json. Aucun geste religieux n’est affiché avant validation.
      </p>
    )
  }

  if (activityId === 'wudu' && practice.content.length !== 8) {
    return <p className="status-message">Le jeu attend exactement huit étapes validées dans practice.json.</p>
  }

  if (activityId === 'prayer') {
    function toggleStep(index) {
      const next = checkedSteps.includes(index)
        ? checkedSteps.filter((step) => step !== index)
        : [...checkedSteps, index]
      setCheckedSteps(next)
      writeStorage(`nouria.kids.${practiceId}`, next)
    }

    return (
      <section className="kids-practice-steps">
        {practice.content.map((step, index) => (
          <label className="kids-check-step" key={`${practiceId}-${index}`}>
            <input
              type="checkbox"
              checked={checkedSteps.includes(index)}
              onChange={() => toggleStep(index)}
            />
            <span>{step}</span>
          </label>
        ))}
        <SourceLinks sources={practice.sources} />
      </section>
    )
  }

  function moveStep(fromIndex, toIndex) {
    if (fromIndex === null || fromIndex === toIndex) return
    setOrder((current) => {
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
    setResultMessage('')
    setDraggedIndex(null)
  }

  function checkOrder() {
    const isCorrect = order.every((step, index) => step.id === index)
    setResultMessage(isCorrect ? 'Bravo, l’ordre est correct !' : 'Continue, puis vérifie encore.')
  }

  return (
    <section className="wudu-game">
      <p>Déplace les étapes ou utilise les boutons pour les remettre dans l’ordre.</p>
      <ol className="wudu-step-list">
        {order.map((step, index) => (
          <li
            key={step.id}
            draggable
            onDragStart={() => setDraggedIndex(index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => moveStep(draggedIndex, index)}
          >
            <span>{step.text}</span>
            <span className="wudu-step-controls">
              <button
                type="button"
                onClick={() => moveStep(index, Math.max(0, index - 1))}
                disabled={index === 0}
                aria-label={`Monter l’étape ${index + 1}`}
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveStep(index, Math.min(order.length - 1, index + 1))}
                disabled={index === order.length - 1}
                aria-label={`Descendre l’étape ${index + 1}`}
              >
                ↓
              </button>
            </span>
          </li>
        ))}
      </ol>
      {resultMessage && <p className="status-message" role="status">{resultMessage}</p>}
      <button className="gold-button" type="button" onClick={checkOrder}>Vérifier l’ordre</button>
      <SourceLinks sources={practice.sources} />
    </section>
  )
}

function Kids() {
  const [activeActivity, setActiveActivity] = useState(null)
  const [selectedWord, setSelectedWord] = useState(null)
  const selectedActivity = [...LEARNING_ACTIVITIES, ...EXTRA_ACTIVITIES]
    .find((activity) => activity.id === activeActivity)

  function openActivity(id) {
    setActiveActivity(id)
    setSelectedWord(null)
  }

  function renderActivity() {
    if (activeActivity === 'alphabet') return <ArabicAlphabet mode="grid" />
    if (activeActivity === 'letters') return <ArabicAlphabet mode="forms" />
    if (activeActivity === 'verses') return <QuranVerseLesson />
    if (activeActivity === 'fatiha') return <QuranMemorizer surahNumbers={[1]} />
    if (activeActivity === 'small-surahs') return <QuranMemorizer surahNumbers={[112, 113, 114]} />
    if (activeActivity === 'prayer' || activeActivity === 'wudu') {
      return <KidsPracticeActivity key={activeActivity} activityId={activeActivity} />
    }
    if (activeActivity === 'stories') return <StoryExamples />
    if (activeActivity === 'quiz') return <QuizGame />
    if (activeActivity === 'coloring') return <ColoringActivity />
    if (activeActivity === 'song') {
      return <QuranMemorizer surahNumbers={[112, 113, 114]} repeat allowRepeat />
    }
    if (activeActivity === 'words') {
      return (
        <section className="kids-word-grid">
          {BASIC_WORDS.map((word) => (
            <button
              type="button"
              className={selectedWord?.arabic === word.arabic ? 'kids-word-card selected' : 'kids-word-card'}
              key={word.arabic}
              onClick={() => setSelectedWord(word)}
            >
              <span className="arabic-text" lang="ar" dir="rtl">{word.arabic}</span>
              <strong>{word.french}</strong>
            </button>
          ))}
          {selectedWord && (
            <p className="status-message kids-word-breakdown">
              {Array.from(selectedWord.arabic).join(' · ')} · {selectedWord.french}
            </p>
          )}
        </section>
      )
    }
    return null
  }

  function renderActivityCards(activities, wideLast = false) {
    return activities.map((activity, index) => (
      <div
        className={wideLast && index === activities.length - 1 ? 'kids-card-wrap kids-card-wide' : 'kids-card-wrap'}
        key={activity.id}
      >
        <GoldCard
          title={activity.title}
          subtitle={activity.subtitle}
          icon={activity.icon}
          active={activeActivity === activity.id}
          onClick={() => openActivity(activity.id)}
        />
      </div>
    ))
  }

  return (
    <main className="page">
      <Header title="Espace Enfants" icon="✦" />
      <section className="kids-welcome">
        <h2>Apprendre en s’amusant</h2>
        <p>Un espace sûr et amusant pour les enfants de 3 à 10 ans.</p>
        <small>Aucun lien externe, aucune publicité, aucun achat.</small>
      </section>

      <h2 className="kids-section-title">Apprendre</h2>
      <div className="kids-grid">
        {renderActivityCards(LEARNING_ACTIVITIES)}
      </div>

      <h2 className="kids-section-title">Jeux et activités</h2>
      <div className="kids-grid">
        {renderActivityCards(EXTRA_ACTIVITIES, true)}
      </div>

      {selectedActivity && (
        <section className="kids-activity-panel">
          <div className="kids-activity-heading">
            <h2>{selectedActivity.title}</h2>
            <button className="secondary-button" type="button" onClick={() => setActiveActivity(null)}>
              Fermer
            </button>
          </div>
          {renderActivity()}
        </section>
      )}
    </main>
  )
}

export default Kids
