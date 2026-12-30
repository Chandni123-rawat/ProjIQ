import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { streamQuestionGeneration } from '../api/client'
import StepProgress from '../components/StepProgress'
import { usePrep } from '../context/PrepContext'

export default function QuestionsPage() {
  const { selectedProject, selectedCategory } = usePrep()
  const [status, setStatus] = useState('idle') // idle | streaming | done | error
  const [progressText, setProgressText] = useState('')
  const [questions, setQuestions] = useState([])
  const [practiced, setPracticed] = useState({})
  const [copiedKey, setCopiedKey] = useState(null)
  const [error, setError] = useState('')
  const abortRef = useRef(null)

  if (!selectedProject || !selectedCategory) {
    return (
      <div className="space-y-6">
        <StepProgress currentStep={4} />
        <div className="rounded-3xl border border-white/10 bg-[#0D1229]/80 p-10 text-center backdrop-blur-md">
          <h1 className="font-display text-3xl text-white">
            Project and Track Required
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#94A3B8]">
            Select one project and one interview category before generating questions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {!selectedProject && (
              <Link to="/select-project" className="haven-btn-dark">
                Select Project
              </Link>
            )}
            {selectedProject && !selectedCategory && (
              <Link to="/select-category" className="haven-btn-dark">
                Select Track
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  const projectId = selectedProject._id || selectedProject.id
  const projectName = selectedProject.name || selectedProject.title

  const handleGenerate = async () => {
    setError('')
    setQuestions([])
    setPracticed({})
    setStatus('streaming')
    setProgressText('Connecting to question generation pipeline...')

    const controller = new AbortController()
    abortRef.current = controller

    try {
      await streamQuestionGeneration({
        projectId,
        category: selectedCategory.title,
        signal: controller.signal,
        onProgress: (evt) => {
          if (evt.stage === 'routed') {
            setProgressText(`Routed to ${evt.node} for ${evt.category}...`)
          } else if (evt.stage === 'streaming') {
            setProgressText(`Streaming structured questions (chunk ${evt.chunk_index})...`)
          }
        },
        onFinal: (finalPayload) => {
          setQuestions(finalPayload.questions || [])
          setStatus('done')
          setProgressText('')
        },
      })
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatus('idle')
        setProgressText('')
        return
      }
      setStatus('error')
      setProgressText('')
      setError(err.message)
    } finally {
      abortRef.current = null
    }
  }

  const handleCancel = () => {
    abortRef.current?.abort()
  }

  const togglePracticed = (idx) => {
    setPracticed((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1600)
    } catch {
      // Clipboard API unavailable
    }
  }

  const copyAll = () => {
    const formatted = questions.map((q, i) => `${i + 1}. ${q}`).join('\n\n')
    copyText(formatted, 'all')
  }

  const practicedCount = Object.values(practiced).filter(Boolean).length
  const practicedPct = questions.length
    ? Math.round((practicedCount / questions.length) * 100)
    : 0

  return (
    <div className="space-y-6">
      <StepProgress currentStep={4} />

      <div className="rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#151B3E]/90 via-[#0F1430]/90 to-[#1A153A]/85 p-7 backdrop-blur-md sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="haven-pill-indigo">{selectedCategory.title}</span>
              <span className="haven-pill-emerald">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Interview Studio
              </span>
            </div>

            <h1 className="font-display text-4xl leading-tight text-white">
              {projectName}
            </h1>

            <div className="flex flex-wrap gap-1.5">
              {(selectedProject.techStack || []).map((tech) => (
                <span key={tech} className="haven-pill-tag">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {questions.length > 0 && status !== 'streaming' && (
              <button
                type="button"
                onClick={copyAll}
                className="haven-btn-outline px-4 py-2.5 text-xs"
              >
                {copiedKey === 'all' ? 'Copied All!' : 'Copy All'}
              </button>
            )}
            {status === 'streaming' ? (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-full border border-rose-400/40 bg-rose-500/15 px-5 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-500/25"
              >
                Cancel Stream
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGenerate}
                className="haven-btn-dark px-6 py-3"
              >
                {questions.length > 0 ? 'Regenerate Questions' : 'Generate Questions'}
              </button>
            )}
          </div>
        </div>
      </div>

      {status === 'streaming' && (
        <div className="space-y-4">
          <div
            role="status"
            className="flex items-center gap-3 rounded-2xl border border-indigo-400/30 bg-indigo-500/15 px-5 py-3.5 text-sm font-medium text-indigo-200"
          >
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-indigo-300" />
            <span>{progressText}</span>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse rounded-2xl border border-white/10 bg-[#0D1229]/70 p-6">
                <div className="h-3 w-24 rounded bg-white/15" />
                <div className="mt-3 h-4 w-5/6 rounded bg-white/10" />
                <div className="mt-2 h-4 w-2/3 rounded bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/30 bg-rose-500/15 px-5 py-3.5 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {questions.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0D1229]/80 px-5 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white">
                {questions.length} Questions Generated
              </span>
              <span className="haven-pill-emerald">
                {practicedCount}/{questions.length} Practiced
              </span>
            </div>
            <div className="flex items-center gap-3 sm:w-56">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400 transition-all duration-300"
                  style={{ width: `${practicedPct}%` }}
                />
              </div>
              <span className="font-mono-tech text-xs text-[#CBD5E1]">
                {practicedPct}%
              </span>
            </div>
          </div>

          <ol className="space-y-3">
            {questions.map((questionText, idx) => {
              const isHypothetical = questionText.includes('[Hypothetical Improvement]')
              const cleanText = questionText.replace('[Hypothetical Improvement]', '').trim()
              const isDone = Boolean(practiced[idx])

              return (
                <li
                  key={idx}
                  className={`rounded-2xl border p-6 backdrop-blur-md transition-all ${
                    isDone
                      ? 'border-emerald-400/30 bg-emerald-500/10'
                      : 'border-white/10 bg-[#0D1229]/80 hover:border-indigo-400/35'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <button
                      type="button"
                      onClick={() => togglePracticed(idx)}
                      title={isDone ? 'Mark as unpracticed' : 'Mark as practiced'}
                      className={`font-mono-tech flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-all ${
                        isDone
                          ? 'border-emerald-400 bg-emerald-400 text-[#050816]'
                          : 'border-white/15 bg-white/[0.05] text-indigo-200 hover:border-indigo-400'
                      }`}
                    >
                      {isDone ? (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        String(idx + 1).padStart(2, '0')
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
                            Question {String(idx + 1).padStart(2, '0')}
                          </span>
                          {isHypothetical && (
                            <span className="haven-pill-amber">
                              Hypothetical Improvement
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => copyText(cleanText, idx)}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white"
                        >
                          {copiedKey === idx ? 'Copied!' : 'Copy'}
                        </button>
                      </div>

                      <p
                        className={`mt-2.5 text-sm leading-relaxed sm:text-[15px] ${
                          isDone ? 'text-[#CBD5E1]' : 'text-white'
                        }`}
                      >
                        {cleanText}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ) : (
        status === 'idle' && (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
            <h2 className="text-base font-semibold text-white">
              Ready to stream your questions
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#94A3B8]">
              Click <span className="font-semibold text-white">Generate Questions</span> above to stream fresher-level questions grounded in {projectName}.
            </p>
          </div>
        )
      )}

      <div className="flex items-center justify-between border-t border-white/10 pt-5">
        <Link to="/select-category" className="text-sm font-medium text-[#94A3B8] hover:text-white">
          ← Change Track
        </Link>
        <Link to="/select-project" className="text-sm font-semibold text-indigo-300 hover:underline">
          Switch Project
        </Link>
      </div>
    </div>
  )
}
