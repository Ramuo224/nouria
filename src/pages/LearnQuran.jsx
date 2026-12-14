import { useEffect, useRef, useState } from 'react'
import ArabicAlphabet from '../components/ArabicAlphabet.jsx'
import GoldCard from '../components/GoldCard.jsx'
import Header from '../components/Header.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import QuranMemorizer from '../components/QuranMemorizer.jsx'
import QuranVerseLesson from '../components/QuranVerseLesson.jsx'
import learnSteps from '../data/learnSteps.json'
import { readStorage, writeStorage } from '../services/storage.js'

const BASIC_WORDS = [
  { arabic: 'باب', french: 'Porte' },
  { arabic: 'بيت', french: 'Maison' },
  { arabic: 'قلم', french: 'Stylo' },
  { arabic: 'ماء', french: 'Eau' },
]

function LearnQuran() {
  const [completedSteps, setCompletedSteps] = useState(() => {
    const savedSteps = readStorage('nouria.learn.completed', [])
    if (!Array.isArray(savedSteps)) return []
    return [...new Set(savedSteps)].filter((id) => learnSteps.some((step) => step.id === id))
  })
  const [activeStepId, setActiveStepId] = useState(null)
  const detailRef = useRef(null)
  const completedCount = completedSteps.length
  const firstIncomplete = learnSteps.find((step) => !completedSteps.includes(step.id))
  const activeStep = learnSteps.find((step) => step.id === activeStepId)
  const progress = Math.round((completedCount / learnSteps.length) * 100)

  useEffect(() => {
    if (activeStepId) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [activeStepId])

  function toggleStep(id) {
    const nextSteps = completedSteps.includes(id)
      ? completedSteps.filter((stepId) => stepId !== id)
      : [...completedSteps, id]
    setCompletedSteps(nextSteps)
    writeStorage('nouria.learn.completed', nextSteps)
  }

  function showStepContent(step) {
    if (step.id === 1) return <ArabicAlphabet mode="grid" />
    if (step.id === 2) return <ArabicAlphabet mode="forms" />
    if (step.id === 3) {
      return (
        <div className="learning-word-grid">
          {BASIC_WORDS.map((word) => (
            <article className="learning-word-card" key={word.arabic}>
              <p className="arabic-text" lang="ar" dir="rtl">{Array.from(word.arabic).join(' · ')}</p>
              <p className="french-text">{word.french}</p>
              <small>Les lettres sont séparées pour t’entraîner.</small>
            </article>
          ))}
        </div>
      )
    }
    if (step.id === 4) return <QuranVerseLesson />
    if (step.id === 5) return <QuranMemorizer surahNumbers={[1]} />
    if (step.id === 6) return <QuranMemorizer surahNumbers={[112, 113, 114]} />
    return <p className="status-message">Contenu indisponible.</p>
  }

  return (
    <main className="page">
      <Header title="Apprendre le Coran pas à pas" icon="🏆" />

      <section className="learning-progress">
        <div className="learning-progress-heading">
          <strong>Ta progression</strong>
          <span>{completedCount}/{learnSteps.length} étapes</span>
        </div>
        <ProgressBar value={progress} label="Ta progression" />
      </section>

      <div className="learning-step-grid">
        {learnSteps.map((step) => {
          const isCompleted = completedSteps.includes(step.id)

          return (
            <div className={`learning-step-card${isCompleted ? ' completed' : ''}`} key={step.id}>
              <GoldCard
                title={step.title}
                subtitle={step.description}
                icon={isCompleted ? '✓' : step.id}
                active={activeStepId === step.id}
              />
              <div className="learning-step-actions">
                <button type="button" onClick={() => setActiveStepId(step.id)}>Lire l’étape</button>
                <button
                  type="button"
                  className={isCompleted ? 'learning-completion completed' : 'learning-completion'}
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={isCompleted}
                >
                  {isCompleted ? 'Étape terminée ✓' : 'Marquer comme terminée'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <button
        className="gold-button"
        type="button"
        disabled={!firstIncomplete}
        onClick={() => firstIncomplete && setActiveStepId(firstIncomplete.id)}
      >
        {firstIncomplete ? 'Continuer l’apprentissage' : 'Les 6 étapes sont terminées'}
      </button>

      {activeStep && (
        <section className="learning-content" ref={detailRef}>
          <div className="learning-content-heading">
            <h2>Étape {activeStep.id} · {activeStep.title}</h2>
            <button type="button" className="secondary-button" onClick={() => setActiveStepId(null)}>
              Fermer
            </button>
          </div>
          {showStepContent(activeStep)}
        </section>
      )}
    </main>
  )
}

export default LearnQuran
