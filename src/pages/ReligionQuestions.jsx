import Header from '../components/Header.jsx'
import GoldCard from '../components/GoldCard.jsx'
import questions from '../data/religionQuestions.json'
import weekProgram from '../data/weekProgram.json'

function ReligionQuestions() {
  const todayNumber = new Date().getDay() || 7

  return (
    <main className="page">
      <Header title="Questions de la Religion" icon="?" />
      <p className="dua-intro">Tout ce que les gens demandent sur l’Islam</p>
      <p className="question-disclaimer">
        Repères généraux accompagnés de leurs sources, pas des fatwas. Pour une situation personnelle ou un avis juridique détaillé, consulte une personne de science qualifiée.
      </p>
      {questions.map((question) => (
        <details className="question-card" key={question.id} open>
          <summary>
            <GoldCard title={question.title} icon="◇" />
          </summary>
          {question.validated && question.text && <p>{question.text}</p>}
          {question.validated && question.source && <small className="dua-source">Références : {question.source}</small>}
          {question.validated && question.sources?.length > 0 && (
            <ul className="question-sources">
              {question.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
                </li>
              ))}
            </ul>
          )}
        </details>
      ))}

      <section className="week-program">
        <h2>Programme de la semaine</h2>
        {weekProgram.map((item) => (
          <div className={`week-program-row${item.dayNumber === todayNumber ? ' today' : ''}`} key={item.dayNumber}>
            <strong>{item.day}</strong>
            <span>{item.action}</span>
          </div>
        ))}
      </section>
    </main>
  )
}

export default ReligionQuestions
